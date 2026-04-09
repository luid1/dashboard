/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Calendar as CalendarIcon, 
  CheckSquare, 
  BarChart3, 
  Users, 
  User, 
  LogOut, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  Baby,
  ShieldCheck,
  Trash2,
  Edit2,
  Download,
  Check,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { db, auth } from './firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  setDoc,
  getDocFromServer,
  updateDoc
} from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged, signOut } from 'firebase/auth';

// --- Error Handling ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

class ErrorBoundary extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    // @ts-ignore
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    // @ts-ignore
    if (this.state.hasError) {
      let message = "Ocorreu um erro inesperado.";
      try {
        // @ts-ignore
        const parsed = JSON.parse((this.state.error as any).message);
        if (parsed.error.includes("insufficient permissions")) {
          message = "Você não tem permissão para realizar esta ação.";
        }
      } catch (e) {}

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center">
            <AlertTriangle className="text-rose-500 w-16 h-16 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Ops! Algo deu errado</h2>
            <p className="text-slate-600 mb-6">{message}</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all"
            >
              Recarregar Aplicativo
            </button>
          </div>
        </div>
      );
    }
    // @ts-ignore
    return this.props.children;
  }
}

// --- Types ---
type Category = 'entrada' | 'saida-fixa' | 'funcionario' | 'variavel' | 'mesada';

interface Transaction {
  id: string;
  category: Category;
  description: string;
  amount: number;
  date: string;
  dateEnd?: string | null;
  isRecorrente: boolean;
  createdBy: string;
  createdAt: number;
}

interface UserProfile {
  id: string;
  display: string;
  role: 'Administrador' | 'Usuário' | 'Pai' | 'Filho';
  avatarKey: string;
  pass: string;
}

// --- Constants ---
const USERS: Record<string, UserProfile> = {
  admin: { id: 'admin', display: 'Admin', role: 'Administrador', avatarKey: 'admin', pass: 'nova' },
  israel: { id: 'israel', display: 'Israel', role: 'Pai', avatarKey: 'israel', pass: 'pai' },
  ana: { id: 'ana', display: 'Ana Karolina', role: 'Usuário', avatarKey: 'ana', pass: 'ana@' },
};

const CAT_CFG: Record<Category, { label: string; color: string; icon: any }> = {
  entrada: { label: 'Entrada', color: 'text-emerald-600 bg-emerald-50', icon: TrendingUp },
  'saida-fixa': { label: 'Saída Fixa', color: 'text-rose-600 bg-rose-50', icon: TrendingDown },
  funcionario: { label: 'Funcionário', color: 'text-amber-600 bg-amber-50', icon: Users },
  variavel: { label: 'Variável', color: 'text-purple-600 bg-purple-50', icon: LayoutDashboard },
  mesada: { label: 'Mesada', color: 'text-blue-600 bg-blue-50', icon: Baby },
};

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

// --- Components ---

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Form states
  const [newTx, setNewTx] = useState({
    category: 'entrada' as Category,
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
  });

  // Connection Test
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const savedUsername = localStorage.getItem('lumin_user');
        if (savedUsername && USERS[savedUsername]) {
          setUser(USERS[savedUsername]);
        }
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
    });
    return unsub;
  }, []);

  // Data fetching
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const q = query(collection(db, 'transactions'), orderBy('date', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction));
      setTransactions(txs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return unsub;
  }, [user, isAuthReady]);

  // Tasks, Goals, Members fetching
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubGoals = onSnapshot(collection(db, 'goals'), (snap) => {
      setGoals(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubMembers = onSnapshot(collection(db, 'users'), (snap) => {
      setFamilyMembers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubTasks();
      unsubGoals();
      unsubMembers();
    };
  }, [user, isAuthReady]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Login attempt started...");
    const u = loginData.username.toLowerCase();
    const p = loginData.password;
    
    if (USERS[u] && USERS[u].pass === p) {
      console.log(`User ${u} credentials valid. Attempting Firebase Auth...`);
      try {
        const authResult = await signInAnonymously(auth);
        console.log("Firebase Auth success:", authResult.user.uid);
        
        const profile = USERS[u];
        const userDocRef = doc(db, 'users', authResult.user.uid);
        
        console.log("Setting user profile in Firestore...");
        await setDoc(userDocRef, {
          display: profile.display,
          role: profile.role,
          avatarKey: profile.avatarKey,
          email: `${u}@familia.com`,
          lastLogin: Date.now()
        });
        
        console.log("Profile set. Updating local state...");
        localStorage.setItem('lumin_user', u);
        setUser(profile); // Força atualização do estado local
        setLoginError('');
        console.log("Login complete.");
      } catch (error: any) {
        console.error("Login Error Details:", error);
        if (error.code === 'auth/operation-not-allowed') {
          setLoginError('O login anônimo não está ativado no Firebase Console.');
        } else {
          setLoginError(`Erro ao conectar: ${error.message || 'Verifique sua conexão'}`);
        }
      }
    } else {
      console.warn("Invalid credentials for user:", u);
      setLoginError('Usuário ou senha incorretos');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('lumin_user');
    setView('home');
  };

  const addTransaction = async () => {
    if (!newTx.description || !newTx.amount || !auth.currentUser) return;
    const amount = parseFloat(newTx.amount.replace(/[^\d,]/g, '').replace(',', '.'));
    
    const txData = {
      category: newTx.category,
      description: newTx.description,
      amount: amount,
      date: newTx.date,
      isRecorrente: ['saida-fixa', 'funcionario', 'mesada'].includes(newTx.category),
      createdBy: auth.currentUser.uid,
      createdAt: Date.now(),
    };

    try {
      await addDoc(collection(db, 'transactions'), txData);
      setNewTx({ ...newTx, description: '', amount: '' });
      setView('home');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'transactions');
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `transactions/${id}`);
    }
  };

  // --- Computed ---
  const filteredTxs = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const [y, m] = t.date.split('-').map(Number);
      return y === now.getFullYear() && m === (now.getMonth() + 1);
    });
  }, [transactions]);

  const totals = useMemo(() => {
    const inc = filteredTxs.filter(t => t.category === 'entrada').reduce((a, b) => a + b.amount, 0);
    const out = filteredTxs.filter(t => t.category !== 'entrada').reduce((a, b) => a + b.amount, 0);
    return { inc, out, net: inc - out };
  }, [filteredTxs]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
              <Wallet className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Lumin Família</h1>
            <p className="text-slate-500 mt-2">Controle financeiro para todos</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wider">Usuário</label>
              <input 
                type="text" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                value={loginData.username}
                onChange={e => setLoginData({ ...loginData, username: e.target.value })}
                placeholder="Ex: israel"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wider">Senha</label>
              <input 
                type="password" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                value={loginData.password}
                onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                placeholder="••••••"
              />
            </div>
            {loginError && <p className="text-red-500 text-sm text-center font-medium">{loginError}</p>}
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
            >
              Entrar no Painel
            </button>
          </form>

          <div className="mt-8 text-center text-xs text-slate-400 uppercase tracking-widest">
            Eco Mix • Sistema Seguro
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-100">
                <Wallet className="text-white w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-xl tracking-tight">Lumin</h2>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Família</p>
              </div>
            </div>
          </div>

          <div className="p-4 border-b border-slate-50 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 border-2 border-blue-500 p-0.5">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-blue-600 font-bold text-xl">
                {user.display[0]}
              </div>
            </div>
            <div>
              <p className="font-bold text-sm">{user.display}</p>
              <p className="text-xs text-slate-500">{user.role}</p>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <NavItem active={view === 'home'} onClick={() => { setView('home'); setIsSidebarOpen(false); }} icon={<LayoutDashboard size={20} />} label="Dashboard" />
            <NavItem active={view === 'add'} onClick={() => { setView('add'); setIsSidebarOpen(false); }} icon={<PlusCircle size={20} />} label="Nova Transação" />
            <NavItem active={view === 'cal'} onClick={() => { setView('cal'); setIsSidebarOpen(false); }} icon={<CalendarIcon size={20} />} label="Calendário" />
            <NavItem active={view === 'obrig'} onClick={() => { setView('obrig'); setIsSidebarOpen(false); }} icon={<CheckSquare size={20} />} label="Obrigações" />
            {user.role === 'Pai' && (
              <div className="pt-4 mt-4 border-t border-slate-50">
                <p className="px-4 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Painel dos Pais</p>
                <NavItem active={view === 'mesada'} onClick={() => { setView('mesada'); setIsSidebarOpen(false); }} icon={<Baby size={20} />} label="Mesadas" />
                <NavItem active={view === 'metas'} onClick={() => { setView('metas'); setIsSidebarOpen(false); }} icon={<Target size={20} />} label="Metas da Família" />
                <NavItem active={view === 'tarefas'} onClick={() => { setView('tarefas'); setIsSidebarOpen(false); }} icon={<CheckSquare size={20} />} label="Tarefas" />
              </div>
            )}
            <NavItem active={view === 'reports'} onClick={() => { setView('reports'); setIsSidebarOpen(false); }} icon={<BarChart3 size={20} />} label="Relatórios" />
            <NavItem active={view === 'users'} onClick={() => { setView('users'); setIsSidebarOpen(false); }} icon={<Users size={20} />} label="Membros" />
          </nav>

          <div className="p-4 border-t border-slate-50">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm"
            >
              <LogOut size={20} />
              Sair da Conta
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 hover:bg-slate-50 rounded-lg">
              <Menu size={24} />
            </button>
            <h2 className="font-bold text-lg text-slate-800">
              {view === 'home' && 'Dashboard'}
              {view === 'add' && 'Nova Transação'}
              {view === 'cal' && 'Calendário'}
              {view === 'obrig' && 'Obrigações'}
              {view === 'mesada' && 'Controle de Mesadas'}
              {view === 'metas' && 'Metas Familiares'}
              {view === 'reports' && 'Relatórios'}
              {view === 'users' && 'Membros da Família'}
            </h2>
          </div>
          <div className="text-sm font-medium text-slate-500">
            {new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence mode="wait">
            {view === 'home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <SummaryCard 
                    label="Entradas" 
                    value={totals.inc} 
                    icon={<TrendingUp className="text-emerald-600" />} 
                    color="emerald"
                  />
                  <SummaryCard 
                    label="Saídas" 
                    value={totals.out} 
                    icon={<TrendingDown className="text-rose-600" />} 
                    color="rose"
                  />
                  <SummaryCard 
                    label="Saldo Líquido" 
                    value={totals.net} 
                    icon={<Wallet className="text-blue-600" />} 
                    color="blue"
                    isBalance
                  />
                </div>

                {/* Parent Quick Actions */}
                {user.role === 'Pai' && (
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <ShieldCheck className="text-blue-500" size={20} />
                      Ações Rápidas de Pai
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <QuickAction color="blue" icon={<Baby size={20} />} label="Pagar Mesada" onClick={() => { setView('add'); setNewTx({ ...newTx, category: 'mesada' }); }} />
                      <QuickAction color="emerald" icon={<TrendingUp size={20} />} label="Novo Ganho" onClick={() => { setView('add'); setNewTx({ ...newTx, category: 'entrada' }); }} />
                      <QuickAction color="rose" icon={<TrendingDown size={20} />} label="Nova Despesa" onClick={() => { setView('add'); setNewTx({ ...newTx, category: 'variavel' }); }} />
                      <QuickAction color="amber" icon={<Target size={20} />} label="Ver Metas" onClick={() => setView('metas')} />
                    </div>
                  </div>
                )}

                {/* Recent Transactions */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">Transações Recentes</h3>
                    <button onClick={() => setView('reports')} className="text-blue-600 text-sm font-bold hover:underline">Ver Tudo</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 text-[10px] uppercase tracking-widest font-bold text-slate-400">
                          <th className="px-6 py-4">Data</th>
                          <th className="px-6 py-4">Descrição</th>
                          <th className="px-6 py-4">Categoria</th>
                          <th className="px-6 py-4 text-right">Valor</th>
                          <th className="px-6 py-4 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredTxs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-12 text-center text-slate-400">Nenhuma transação este mês.</td>
                          </tr>
                        ) : (
                          filteredTxs.map(tx => (
                            <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="px-6 py-4 text-sm text-slate-500">{new Date(tx.date).toLocaleDateString('pt-BR')}</td>
                              <td className="px-6 py-4 font-medium text-slate-800">{tx.description}</td>
                              <td className="px-6 py-4">
                                <span className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", CAT_CFG[tx.category].color)}>
                                  {CAT_CFG[tx.category].label}
                                </span>
                              </td>
                              <td className={cn("px-6 py-4 text-right font-mono font-bold", tx.category === 'entrada' ? "text-emerald-600" : "text-rose-600")}>
                                {tx.category === 'entrada' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button onClick={() => deleteTransaction(tx.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'add' && (
              <motion.div 
                key="add"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
              >
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Categoria</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                        value={newTx.category}
                        onChange={e => setNewTx({ ...newTx, category: e.target.value as Category })}
                      >
                        <option value="entrada">Entrada / Ganho</option>
                        <option value="saida-fixa">Saída Fixa</option>
                        <option value="funcionario">Funcionário / Serviço</option>
                        <option value="variavel">Despesa Variável</option>
                        <option value="mesada">Mesada / Filho</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Data</label>
                      <input 
                        type="date" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                        value={newTx.date}
                        onChange={e => setNewTx({ ...newTx, date: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Descrição</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: Supermercado, Salário, Mesada do Israelzinho..."
                      value={newTx.description}
                      onChange={e => setNewTx({ ...newTx, description: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Valor (R$)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-lg"
                      placeholder="R$ 0,00"
                      value={newTx.amount}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (!val) { setNewTx({ ...newTx, amount: '' }); return; }
                        const num = (parseInt(val, 10) / 100).toFixed(2);
                        setNewTx({ ...newTx, amount: 'R$ ' + parseFloat(num).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) });
                      }}
                    />
                  </div>

                  <button 
                    onClick={addTransaction}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <PlusCircle size={20} />
                    Registrar Transação
                  </button>
                </div>
              </motion.div>
            )}

            {view === 'mesada' && (
              <motion.div key="mesada" className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4">Controle de Mesadas</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {transactions.filter(t => t.category === 'mesada').map(t => (
                      <MesadaCard key={t.id} name={t.description} value={t.amount} status="Pago" />
                    ))}
                    {transactions.filter(t => t.category === 'mesada').length === 0 && (
                      <p className="text-slate-400 text-center col-span-2 py-8">Nenhuma mesada registrada.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'metas' && (
              <motion.div key="metas" className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800">Metas da Família</h3>
                    {user.role === 'Pai' && (
                      <button 
                        onClick={async () => {
                          const title = prompt("Título da Meta:");
                          const target = prompt("Valor Alvo (R$):");
                          if (title && target) {
                            await addDoc(collection(db, 'goals'), {
                              title,
                              target: parseFloat(target),
                              current: 0,
                              color: 'blue',
                              createdBy: auth.currentUser?.uid,
                              createdAt: Date.now()
                            });
                          }
                        }}
                        className="text-blue-600 text-sm font-bold flex items-center gap-1"
                      >
                        <PlusCircle size={16} /> Nova Meta
                      </button>
                    )}
                  </div>
                  <div className="space-y-8">
                    {goals.map(goal => (
                      <GoalItem key={goal.id} title={goal.title} current={goal.current} target={goal.target} color={goal.color} />
                    ))}
                    {goals.length === 0 && (
                      <p className="text-slate-400 text-center py-8">Nenhuma meta definida.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'tarefas' && (
              <motion.div key="tarefas" className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800">Tarefas e Recompensas</h3>
                    {user.role === 'Pai' && (
                      <button 
                        onClick={async () => {
                          const title = prompt("O que precisa ser feito?");
                          const reward = prompt("Recompensa (R$):");
                          const assignee = prompt("Para quem?");
                          if (title && reward && assignee) {
                            await addDoc(collection(db, 'tasks'), {
                              title,
                              reward: parseFloat(reward),
                              status: 'Pendente',
                              assignee,
                              createdBy: auth.currentUser?.uid,
                              createdAt: Date.now()
                            });
                          }
                        }}
                        className="text-blue-600 text-sm font-bold flex items-center gap-1"
                      >
                        <PlusCircle size={16} /> Nova Tarefa
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                    {tasks.map(task => (
                      <TaskItem 
                        key={task.id} 
                        title={task.title} 
                        reward={task.reward} 
                        status={task.status} 
                        assignee={task.assignee}
                        onToggle={async () => {
                          if (user.role === 'Pai' || task.assignee.toLowerCase().includes(user.display.toLowerCase())) {
                            await updateDoc(doc(db, 'tasks', task.id), {
                              status: task.status === 'Concluído' ? 'Pendente' : 'Concluído'
                            });
                          }
                        }}
                      />
                    ))}
                    {tasks.length === 0 && (
                      <p className="text-slate-400 text-center py-8">Nenhuma tarefa pendente.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'users' && (
              <motion.div key="users" className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {familyMembers.map(member => (
                    <div key={member.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center text-center">
                      <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-blue-500 p-1 mb-4">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-blue-600 font-bold text-3xl">
                          {member.display?.[0]}
                        </div>
                      </div>
                      <h4 className="font-bold text-slate-800 text-lg">{member.display}</h4>
                      <p className="text-sm text-slate-500 mb-4">{member.role}</p>
                      <div className="w-full pt-4 border-t border-slate-50 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                        Visto por último: {member.lastLogin ? new Date(member.lastLogin).toLocaleDateString() : 'Nunca'}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Placeholder for other views */}
            {['cal', 'obrig', 'reports', 'users'].includes(view) && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <LayoutDashboard size={40} />
                </div>
                <p className="font-medium">Módulo em desenvolvimento para a versão Família</p>
                <button onClick={() => setView('home')} className="mt-4 text-blue-600 font-bold hover:underline">Voltar ao Início</button>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}

// --- Sub-components ---

interface NavItemProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function NavItem({ active, icon, label, onClick }: NavItemProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm",
        active 
          ? "bg-blue-600 text-white shadow-lg shadow-blue-100" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

interface SummaryCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: 'emerald' | 'rose' | 'blue';
  isBalance?: boolean;
}

function SummaryCard({ label, value, icon, color, isBalance }: SummaryCardProps) {
  const colorClasses: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-3 rounded-2xl", colorClasses[color])}>
          {icon}
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
      </div>
      <div className={cn(
        "text-2xl font-mono font-bold",
        isBalance ? (value >= 0 ? "text-emerald-600" : "text-rose-600") : "text-slate-900"
      )}>
        R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      </div>
    </div>
  );
}

interface QuickActionProps {
  color: 'blue' | 'emerald' | 'rose' | 'amber';
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function QuickAction({ color, icon, label, onClick }: QuickActionProps) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 hover:bg-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
    rose: "bg-rose-50 text-rose-600 hover:bg-rose-100",
    amber: "bg-amber-50 text-amber-600 hover:bg-amber-100",
  };

  return (
    <button 
      onClick={onClick}
      className={cn("flex flex-col items-center gap-2 p-4 rounded-2xl transition-all active:scale-95", colors[color])}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

interface MesadaCardProps {
  name: string;
  value: number;
  status: 'Pago' | 'Pendente';
}

function MesadaCard({ name, value, status }: any) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm">
          <Baby size={20} className="text-blue-500" />
        </div>
        <div>
          <p className="font-bold text-sm text-slate-800">{name}</p>
          <p className="text-xs text-slate-500">R$ {value.toFixed(2)}</p>
        </div>
      </div>
      <span className={cn(
        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
        status === 'Pago' ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
      )}>
        {status}
      </span>
    </div>
  );
}

interface GoalItemProps {
  title: string;
  current: number;
  target: number;
  color: string;
}

function GoalItem({ title, current, target, color }: any) {
  const percent = Math.min(100, (current / target) * 100);
  const colors: Record<string, string> = {
    blue: "bg-blue-600",
    emerald: "bg-emerald-600",
    amber: "bg-amber-600",
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <div>
          <h4 className="font-bold text-slate-800">{title}</h4>
          <p className="text-xs text-slate-500">Meta: R$ {target.toLocaleString('pt-BR')}</p>
        </div>
        <div className="text-right">
          <p className="font-mono font-bold text-blue-600">R$ {current.toLocaleString('pt-BR')}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{percent.toFixed(0)}%</p>
        </div>
      </div>
      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={cn("h-full rounded-full", colors[color] || "bg-blue-600")}
        />
      </div>
    </div>
  );
}

interface TaskItemProps {
  title: string;
  reward: number;
  status: 'Concluído' | 'Pendente';
  assignee: string;
  onToggle?: () => void;
}

function TaskItem({ title, reward, status, assignee, onToggle }: any) {
  return (
    <div 
      onClick={onToggle}
      className={cn(
        "flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors",
        status === 'Concluído' && "opacity-75"
      )}
    >
      <div className="flex items-center gap-3">
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm",
          status === 'Concluído' ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-white border-slate-200 text-slate-400"
        )}>
          {status === 'Concluído' ? <Check size={20} /> : <CheckSquare size={20} />}
        </div>
        <div>
          <p className={cn("font-bold text-sm text-slate-800", status === 'Concluído' && "line-through")}>{title}</p>
          <p className="text-xs text-slate-500">{assignee} • R$ {reward.toFixed(2)}</p>
        </div>
      </div>
      <span className={cn(
        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
        status === 'Concluído' ? "bg-emerald-100 text-emerald-600" : "bg-slate-200 text-slate-500"
      )}>
        {status}
      </span>
    </div>
  );
}
