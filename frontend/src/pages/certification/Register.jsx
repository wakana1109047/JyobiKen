import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"

const grad_options = {
    high: ['1年', '2年', '3年', '4年'],       // 高度情報工学科
    synthesis: ['1年', '2年', '3年'],         // 総合システム科
    system: ['1年', '2年']                    // 情報システム科
}

export default function Register() {
    const navigate = useNavigate()
    const { register, handleSubmit, getValues, watch, formState: { errors } } = useForm({
        defaultValues: { name: '', department: 'system', grade: '1年', email: '', password: '', passwordConfirm: '', agreement: false }
    })

    const selectedDepartment = watch('department')

    const onsubmit = async (data) => {
        try {
            const response = await fetch('http://localhost:8080/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: data.name,
                    department: data.department,
                    grade: data.grade,
                    email: data.email,
                    password: data.password,
                    agreement: data.agreement
                }),
            })

            if (response.ok) {
                console.log('登録成功！')
                navigate('/login')
            } else {
                console.error('登録失敗 ステータスコード：', response.status)
                alert('登録に失敗しました。入力内容を確認してください')
            }
        } catch (error) {
            console.error('通信エラー：', error)
            alert('サーバとの通信に失敗しました')
        }
    }

    const onerror = (error) => console.log('フォームエラー', error)

    return (
        <div>
            <main className="register-area">
                <div className="card register-card">
                    <div className="card-body p-4 p-sm-5">
                        <h1 className="register-title text-center mb-2">アカウント作成</h1>
                        <p className="text-secondary small text-center mb-4">必要な情報を入力して登録してください</p>

                        <form id="registerForm" onSubmit={handleSubmit(onsubmit, onerror)} noValidate>
                            {/* 氏名 */}
                            <div className="mb-3">
                                <label htmlFor="name" className="form-label auth-form-label fw-bold">氏名</label>
                                <input
                                    type="text"
                                    className={`form-control auth-form-control ${errors.name ? 'is-invalid' : ''}`}
                                    id="name"
                                    placeholder="氏名を入力"
                                    autoComplete="name"
                                    {...register('name', { required: '名前は必須です' })}
                                />
                                <div className="invalid-feedback">{errors.name?.message}</div>
                            </div>

                            {/* 学科／学年 */}
                            <div className="row mb-3">
                                <div className="col-md-6 mb-3 mb-md-0">
                                    <label htmlFor="department" className="form-label auth-form-label fw-bold">学科</label>
                                    <select className="form-select" id="department" {...register('department')}>
                                        <option value="high">高度情報工学科</option>
                                        <option value="synthesis">総合システム科</option>
                                        <option value="system">情報システム科</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="grade" className="form-label auth-form-label fw-bold">学年</label>
                                    <select className="form-select" id="grade" {...register('grade', { required: '学年を選択してください' })}>
                                        {grad_options[selectedDepartment]?.map((gradeOption) => (
                                            <option key={gradeOption} value={gradeOption}>{gradeOption}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* 学校メールアドレス */}
                            <div className="mb-3">
                                <label htmlFor="email" className="form-label auth-form-label fw-bold">メールアドレス</label>
                                <input
                                    type="email"
                                    className={`form-control auth-form-control ${errors.email ? 'is-invalid' : ''}`}
                                    id="email"
                                    placeholder="example@email.com"
                                    autoComplete="email"
                                    {...register('email', {
                                        required: 'メールは必須です',
                                        pattern: { value: /^[a-z]\.[a-z]{1,20}\.sys\d+@morijyobi\.ac\.jp$/i, message: '学校のメールアドレスを入力してください' }
                                    })}
                                />
                                <div className="invalid-feedback">{errors.email?.message}</div>
                            </div>

                            {/* パスワード */}
                            <div className="mb-3">
                                <label htmlFor="password" className="form-label auth-form-label fw-bold">パスワード</label>
                                <input
                                    type="password"
                                    className={`form-control auth-form-control ${errors.password ? 'is-invalid' : ''}`}
                                    id="password"
                                    placeholder="パスワードを入力"
                                    autoComplete="new-password"
                                    {...register('password', {
                                        required: 'パスワードは必須です',
                                        minLength: { value: 8, message: 'パスワードは8文字以上で入力してください' }
                                    })}
                                />
                                <div className="invalid-feedback">{errors.password?.message}</div>
                            </div>

                            {/* パスワード確認 */}
                            <div className="mb-3">
                                <label htmlFor="password-confirm" className="form-label auth-form-label fw-bold">パスワード（確認用）</label>
                                <input
                                    type="password"
                                    className={`form-control auth-form-control ${errors.passwordConfirm ? 'is-invalid' : ''}`}
                                    id="password-confirm"
                                    placeholder="もう一度入力"
                                    autoComplete="new-password"
                                    {...register('passwordConfirm', {
                                        required: 'パスワードの再入力は必須です',
                                        validate: (value) => value === getValues().password || 'パスワードが一致しません'
                                    })}
                                />
                                <div className="invalid-feedback">{errors.passwordConfirm?.message}</div>
                            </div>

                            {/* 登録ボタン */}
                            <button type="submit" className="btn btn-primary auth-submit-btn w-100">登録する</button>
                        </form>

                        {/* ログインへのリンク */}
                        <div className="text-center mt-4">
                            <p className="text-secondary small mb-2">すでにアカウントをお持ちの方は</p>
                            <Link to="/login" className="login-link">ログインはこちら →</Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
