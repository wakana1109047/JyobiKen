import { Link, useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { apiRequest } from "../../api"

export default function Login({ onLogin }) {
    const navigate = useNavigate() // ページ遷移用
    const location = useLocation()
    const [submitError, setSubmitError] = useState('')

    // React Hook Form の初期化
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            email: '',
            password: '',
        },
    })

    // 送信（バリデーション成功時）の処理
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
            onLogin(currentUser.account)
            if(currentUser.account.role === 'ADMIN'){
                navigate('/admin-home', {replace: true})
            } else {
                navigate('/', {replace: true })
            }
        } catch (error) {
            setSubmitError(error.message)
        }
    }

    return (
        <div>
            {/* ログインエリア */}
            <main className="login-area">
                <div className="card login-card">
                    <div className="card-body p-5">
                        <h1 className="login-title text-center mb-2">
                            ログイン
                        </h1>
                        <p className="description text-center mb-4">
                            アカウントにログインしてください
                        </p>

                        {location.state?.message && (
                            <div className="alert alert-success" role="status">{location.state.message}</div>
                        )}
                        {submitError && <div className="alert alert-danger" role="alert">{submitError}</div>}
                        <form id="loginForm" onSubmit={handleSubmit(onsubmit)} noValidate>
                            {/* メールアドレス */}
                            <div className="mb-4">
                                <label htmlFor="email" className="form-label fw-bold">
                                    メールアドレス
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    placeholder="example@email.com"
                                    autoComplete="email"
                                    {...register('email', {
                                        required: 'メールアドレスは必須です',
                                        pattern: {
                                            value: /^[^@\s]+@morijyobi\.ac\.jp$/i,
                                            message: '学校のメールアドレスを入力してください'
                                        }
                                    })}
                                />
                                {/* エラーメッセージを表示 */}
                                <div className="invalid-feedback">
                                    {errors.email?.message}
                                </div>
                            </div>

                            {/* パスワード */}
                            <div className="mb-4">
                                <label htmlFor="password" className="form-label fw-bold">
                                    パスワード
                                </label>
                                <input
                                    type="password"
                                    id="password"
                                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                    placeholder="パスワードを入力"
                                    autoComplete="current-password"
                                    {...register('password', {
                                        required: 'パスワードの入力は必須です',
                                        minLength: {
                                            value: 8,
                                            message: 'パスワードは8文字以上で入力してください'
                                        }
                                    })}
                                />
                                {/* エラーメッセージを表示 */}
                                <div className="invalid-feedback">{errors.password?.message}</div>
                            </div>

                            {/* ログインボタン */}
                            <button type="submit" className="btn btn-primary w-100">
                                ログイン
                            </button>
                        </form>

                        {/* 登録リンク */}
                        <div className="text-center mt-4">
                            <p className="text-secondary small mb-2">
                                アカウントをお持ちでない方は
                            </p>
                            <Link to="/register" className="register-link">
                                新規登録はこちら →
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
