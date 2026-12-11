import { Link, useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { apiRequest } from "../../api"

// App.jsxの引数に変更   ※修正前：onLogin 修正後：setUser
export default function Login({ setUser }) {
    const navigate = useNavigate()
    const location = useLocation()
    const [submitError, setSubmitError] = useState('')

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { email: '', password: '' },
    })

    const onsubmit = async (data) => {
        setSubmitError('')
        try {
            await apiRequest('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    email: data.email.trim().toLowerCase(),
                    password: data.password,
                }),
            })
            const currentUser = await apiRequest('/api/me')
            // App.jsxの引数に変更   ※修正前：onLogin 修正後：setUser

            // APIの情報を画面側で扱う形式に合わせる
            const account = {
                ...currentUser.account, role: currentUser.account.role.toLowerCase(),
            }


            setUser(account)
            if (account.role === 'admin') {
                navigate('/admin-home', { replace: true })
            } else {
                navigate('/', { replace: true })
            }
        } catch (error) {
            setSubmitError(error.message)
        }
    }

    return (
        <div className="auth-page-wrapper">
            <header className="auth-header">
                <Link to="/login" className="logo">JyobiKen</Link>
            </header>
            <main className="login-area">
                <div className="card login-card">
                    <div className="card-body p-4 p-sm-5">
                        <h1 className="login-title text-center mb-2">ログイン</h1>
                        <p className="text-secondary small text-center mb-4">アカウントにログインしてください</p>

                        {location.state?.message && (
                            <div className="alert alert-success" role="status">{location.state.message}</div>
                        )}
                        {submitError && <div className="alert alert-danger" role="alert">{submitError}</div>}

                        <form id="loginForm" onSubmit={handleSubmit(onsubmit)} noValidate>
                            {/* メールアドレス */}
                            <div className="mb-4">
                                <label htmlFor="email" className="form-label auth-form-label fw-bold">メールアドレス</label>
                                <input
                                    type="email"
                                    id="email"
                                    className={`form-control auth-form-control ${errors.email ? 'is-invalid' : ''}`}
                                    placeholder="example@email.com"
                                    autoComplete="email"
                                    {...register('email', {
                                        required: 'メールアドレスは必須です',
                                        pattern: { value: /^[^@\s]+@morijyobi\.ac\.jp$/i, message: '学校のメールアドレスを入力してください' }
                                    })}
                                />
                                <div className="invalid-feedback">{errors.email?.message}</div>
                            </div>

                            {/* パスワード */}
                            <div className="mb-4">
                                <label htmlFor="password" className="form-label auth-form-label fw-bold">パスワード</label>
                                <input
                                    type="password"
                                    id="password"
                                    className={`form-control auth-form-control ${errors.password ? 'is-invalid' : ''}`}
                                    placeholder="パスワードを入力"
                                    autoComplete="current-password"
                                    {...register('password', {
                                        required: 'パスワードの入力は必須です',
                                        minLength: { value: 8, message: 'パスワードは8文字以上で入力してください' }
                                    })}
                                />
                                <div className="invalid-feedback">{errors.password?.message}</div>
                            </div>

                            <button type="submit" className="btn btn-primary auth-submit-btn w-100">ログイン</button>
                        </form>

                        {/* 新規登録 */}
                        <div className="text-center mt-4">
                            <p className="text-secondary small mb-2">アカウントをお持ちでない方は</p>
                            <Link to="/register" className="register-link">新規登録はこちら →</Link>
                        </div>

                        {/* 再設定 */}
                        <div className="text-center mt-4">
                            <Link to="/reset-password" className="reset-link">パスワードを忘れた方はこちら →</Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
