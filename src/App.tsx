import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Header from './components/Header'
import Orders from './pages/Orders'
import Payments from './pages/Payments'
import CreateOrder from './pages/CreateOrder'
import EditOrder from './pages/EditOrder'
import OrderDetail from './pages/OrderDetail'
import ProtectedRoute from './components/ProtectedRoute'
import SessionTimeoutHandler from './components/SessionTimeoutHandler'

function App() {
    return (
        <AuthProvider>
            <div className="App">
                <SessionTimeoutHandler />
                <Header />
                <div className="container mt-4">
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/" element={<Navigate to="/login" />} />
                        <Route path="/orders" element={
                            <ProtectedRoute>
                                <Orders />
                            </ProtectedRoute>
                        } />
                        <Route path="/payments" element={
                            <ProtectedRoute>
                                <Payments />
                            </ProtectedRoute>
                        } />
                        <Route path="/orders/create" element={
                            <ProtectedRoute>
                                <CreateOrder />
                            </ProtectedRoute>
                        } />
                        <Route path="/orders/:orderId" element={
                            <ProtectedRoute>
                                <OrderDetail />
                            </ProtectedRoute>
                        } />
                        <Route path="/orders/:orderId/edit" element={
                            <ProtectedRoute>
                                <EditOrder />
                            </ProtectedRoute>
                        } />
                    </Routes>
                </div>
            </div>
        </AuthProvider>
    )
}

export default App