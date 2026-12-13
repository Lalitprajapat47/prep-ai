import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout } from "../services/auth.api";
import toast from "react-hot-toast";

export const useAuth = () => {

    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading } = context
    const getAuthErrorMessage = (error, fallback) => {
        if (error?.response?.data?.message) return error.response.data.message
        if (error?.request) return "Cannot reach the PrepAI server. Check that the backend is running."
        return fallback
    }

    const handleLogin = async ({ email, password }) => {
        setLoading(true)
        try {
            const data = await login({ email, password })
            if (data && data.user) {
                setUser(data.user)
                toast.success(`Welcome back, ${data.user.username}!`)
                return true
            }
            return false
        } catch (error) {
            toast.error(getAuthErrorMessage(error, "Invalid email or password"))
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleRegistar = async ({ username, email, password }) => {
        setLoading(true)
        try {
            const data = await register({ username, email, password })
            if (data && data.user) {
                setUser(data.user)
                toast.success(`Welcome to PrepAI, ${data.user.username}!`)
                return true
            }
            return false
        } catch (error) {
            toast.error(getAuthErrorMessage(error, "Registration failed. Try again."))
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
            setUser(null)
            toast.success("Logged out successfully")
        } catch {
            toast.error("Something went wrong while logging out")
        } finally {
            setLoading(false)
        }
    }

    return { user, loading, handleRegistar, handleLogin, handleLogout }
}
