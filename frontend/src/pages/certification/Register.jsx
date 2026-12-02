import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { apiRequest } from "../../api"

const grad_options = {
    '高度情報工学科': ['1', '2', '3', '4'],
    '総合システム工学科': ['1', '2', '3'],
    '情報システム科': ['1', '2']
}

export default function Register() {
    const navigate = useNavigate()
    const { register, handleSubmit, getValues, control, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            department: '情報システム科',
            schoolYear: '1',
            email: '',
            recoveryEmail: '',
            password: '',
            passwordConfirm: '',
            productionEnrolled: false
        }
    })

    const selectedDepartment = useWatch({ control, name: 'department' })
    const [submitError, setSubmitError] = useState('')

    const onsubmit = async (data) => {
        setSubmitError('')
        try {
            await apiRequest('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: data.name,
                    department: data.department,
                    schoolYear: Number(data.schoolYear),
                    email: data.email,
                    recoveryEmail: data.recoveryEmail.trim() || null,
                    password: data.password,
                    passwordConfirm: data.passwordConfirm,
                    productionEnrolled: data.productionEnrolled
                }),
            })
            navigate('/login', { state: { message: 'アカウントを作成しました。ログインしてください。' } })
        } catch (error) {
            setSubmitError(error.message)
        }
    }

    return (
        <div>
            <main className="register-area">
                <div className="card register-card">
                    <div className="card-body p-4 p-sm-5">
                        <h1 className="register-title text-center mb-2">アカウント作成</h1>
                        <p className="text-secondary small text-center mb-4">必要な情報を入力して登録してください</p>

                        <form id="registerForm" onSubmit={handleSubmit(onsubmit)} noValidate>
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
                                        <option value="高度情報工学科">高度情報工学科</option>
                                        <option value="総合システム工学科">総合システム工学科</option>
                                        <option value="情報システム科">情報システム科</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="schoolYear" className="form-label auth-form-label fw-bold">学年</label>
                                    <select className="form-select" id="schoolYear" {...register('schoolYear', { required: '学年を選択してください' })}>
                                        {grad_options[selectedDepartment]?.map((gradeOption) => (
                                            <option key={gradeOption} value={gradeOption}>{gradeOption}年</option>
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
                                        pattern: { value: /^[^@\s]+@morijyobi\.ac\.jp$/i, message: '学校のメールアドレスを入力してください' }
                                    })}
                                />
                                <div className="invalid-feedback">{errors.email?.message}</div>
                            </div>

                            {/* 外部メールアドレス */}
                            <div className="mb-3">
                                <label htmlFor="recoveryEmail" className="form-label auth-form-label fw-bold">
                                    メールアドレス2<span className="text-danger"> ※任意</span>
                                </label>
                                <input
                                    type="email"
                                    className={`form-control auth-form-control ${errors.recoveryEmail ? 'is-invalid' : ''}`}
                                    id="recoveryEmail"
                                    placeholder="example@email.com"
                                    autoComplete="email"
                                    {...register('recoveryEmail', {
                                        validate: (value) => {
                                            if (!value) return true
                                            const tempInput = document.createElement('input')
                                            tempInput.type = 'email'
                                            tempInput.value = value
                                            return tempInput.checkValidity() || '正しいメールアドレスの形式で入力してください'
                                        }
                                    })}
                                />
                                <div className="invalid-feedback">{errors.recoveryEmail?.message}</div>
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
                                        minLength: { value: 8, message: 'パスワードは8文字以上で入力してください' },
                                        pattern: { value: /^(?=.*[A-Za-z])(?=.*[0-9]).*$/, message: 'パスワードには英字と数字を両方含めてください' }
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

                            {/* 修了制作の受講確認 */}
                            <div className="form-check my-4">
                                <input type="checkbox" className="form-check-input auth-check-input" id="productionEnrolled" {...register('productionEnrolled')} />
                                <label className="form-check-label" htmlFor="productionEnrolled">今学期の修了制作を受講する</label>
                            </div>
                            {/* 登録ボタン */}
                            {submitError && <div className="alert alert-danger" role="alert">{submitError}</div>}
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

