import { useState } from 'react';
import { Link } from 'react-router-dom';

// 認証コードを学校メアド宛に送信
export default function ResetPassword() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);

    const handleChange = (e) => {
        setEmail(e.target.value);
        if (error) setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // 簡易的なメールアドレスバリデーション
        if (!email.endsWith('@morijyobi.ac.jp')) {
            setError('学校のメールアドレス（@morijyobi.ac.jp）を入力してください。');
            return;
        }

        // TODO: バックエンドの仮パスワード発行・メール送信APIと連携する
        // 例: await apiRequest('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });

        setIsCompleted(true);
    };

    return (
        <div className="auth-page-wrapper">
            <header className="auth-header">
                <Link to="/login" className="logo">JyobiKen</Link>
            </header>

            <main className="login-area">
                <div className="card login-card">
                    <div className="card-body p-4 p-sm-5">
                        {!isCompleted ? (
                            <>
                                <h1 className="login-title text-center mb-2">仮パスワードの発行</h1>
                                <p className="text-secondary small text-center mb-4">
                                    ご登録のメールアドレスを入力してください。<br />
                                    ログイン用の仮パスワードをお送りします。
                                </p>

                                {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label htmlFor="email" className="form-label auth-form-label fw-bold">メールアドレス</label>
                                        <input
                                            type="email"
                                            className="form-control auth-form-control"
                                            id="email"
                                            name="email"
                                            placeholder="example@morijyobi.ac.jp"
                                            autoComplete="email"
                                            value={email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary auth-submit-btn w-100">
                                        仮パスワードを送信する
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div className="text-center">
                                <div className="mb-3" style={{ fontSize: '40px' }}>✉️</div>
                                <h1 className="login-title mb-3">メールを送信しました</h1>
                                <p className="text-secondary small mb-4">
                                    入力されたメールアドレス宛に仮パスワードをお送りしました。<br />
                                    メールをご確認のうえ、仮パスワードでログインしてください。
                                </p>
                                <Link to="/login" className="btn btn-primary auth-submit-btn w-100">
                                    ログイン画面へ戻る
                                </Link>
                            </div>
                        )}

                        {!isCompleted && (
                            <div className="text-center mt-4 pt-3 border-top">
                                <Link to="/login" className="register-link">← ログイン画面に戻る</Link>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}