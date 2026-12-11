import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// 学科ごとの学年選択肢定義
const grad_options = {
    '高度情報工学科': ['1', '2', '3', '4'],
    '総合システム工学科': ['1', '2', '3'],
    '情報システム科': ['1', '2']
};

export default function ProfileEdit({ user, setUser }) {
    const navigate = useNavigate();
    const imageInputRef = useRef(null);

    // フォームの状態管理（学科と学年を分離して保持）
    const [formData, setFormData] = useState({
        name: user?.name || '山田 太郎',
        department: user?.department || '情報システム科',
        schoolYear: String(user?.schoolYear || '1'),
        email: user?.email || 'example@morijyobi.ac.jp',
        introduction: user?.introduction || 'よろしくお願いします！',
        password: '',
        confirmPassword: ''
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => {
            const updated = { ...prev, [name]: value };

            // 学科を変更した際、選択中の学年が存在しなければ調整する
            if (name === 'department') {
                const availableGrades = grad_options[value] || ['1'];
                if (!availableGrades.includes(prev.schoolYear)) {
                    updated.schoolYear = availableGrades[availableGrades.length - 1];
                }
            }

            return updated;
        });

        if (error) setError('');
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => setImagePreview(event.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handleClearImage = () => {
        setImagePreview(null);
        if (imageInputRef.current) imageInputRef.current.value = '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // パスワードのバリデーション
        if (formData.password || formData.confirmPassword) {
            if (formData.password.length < 8) {
                setError('新しいパスワードは8文字以上で入力してください。');
                return;
            }
            if (formData.password !== formData.confirmPassword) {
                setError('確認用パスワードが一致しません。');
                return;
            }
        }

        // ユーザー情報を更新（setUserを呼び出す）
        if (setUser) {
            setUser((prev) => ({
                ...prev,
                name: formData.name,
                department: formData.department,
                schoolYear: Number(formData.schoolYear),
                email: formData.email,
                introduction: formData.introduction,
            }));
        }

        // TODO: バックエンドのプロフィール更新APIと連携する
        alert('プロフィールを保存しました。');
        navigate('/mypage');
    };

    return (
        <main className="main-content">
            <div className="top-header">
                <h1 className="page-title">プロフィール編集</h1>
            </div>

            <Link to="/mypage" className="back-link text-decoration-none small text-primary mb-3 d-inline-block">← マイページに戻る</Link>

            <section className="content-card">
                {error && <div className="alert alert-danger mb-4 small" role="alert">{error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* アイコン画像エリア */}
                    <div className="profile-image-area text-center mb-4">
                        <div className="profile-image mx-auto mb-3 position-relative">
                            {imagePreview ? (
                                <img src={imagePreview} alt="プロフィールプレビュー" className="w-100 h-100 object-fit-cover rounded-circle" />
                            ) : (
                                <span>👤</span>
                            )}
                        </div>

                        <div className="d-inline-flex align-items-center gap-2">
                            <label htmlFor="profile-image-input" className="btn btn-outline-primary btn-sm mb-0">画像を変更する</label>
                            {imagePreview && (
                                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClearImage} title="画像を取り消す">✕ 取り消す</button>
                            )}
                        </div>

                        <input ref={imageInputRef} type="file" id="profile-image-input" accept="image/*" className="d-none" onChange={handleImageChange} />
                        <p className="form-text mt-2 mb-0">JPG・PNG形式の画像を選択してください。</p>
                    </div>

                    <hr className="mb-4" />

                    {/* 名前 */}
                    <div className="mb-4">
                        <label htmlFor="name" className="form-label fw-bold small">名前</label>
                        <input type="text" id="name" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
                    </div>

                    {/* 学科／学年（プルダウン形式） */}
                    <div className="row mb-4">
                        <div className="col-md-6 mb-3 mb-md-0">
                            <label htmlFor="department" className="form-label fw-bold small">学科</label>
                            <select
                                id="department"
                                name="department"
                                className="form-select"
                                value={formData.department}
                                onChange={handleChange}
                            >
                                <option value="高度情報工学科">高度情報工学科</option>
                                <option value="総合システム工学科">総合システム工学科</option>
                                <option value="情報システム科">情報システム科</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="schoolYear" className="form-label fw-bold small">学年</label>
                            <select
                                id="schoolYear"
                                name="schoolYear"
                                className="form-select"
                                value={formData.schoolYear}
                                onChange={handleChange}
                            >
                                {grad_options[formData.department]?.map((gradeOption) => (
                                    <option key={gradeOption} value={gradeOption}>{gradeOption}年</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* 学校メールアドレス（固定） */}
                    <div className="mb-4">
                        <label htmlFor="email" className="form-label fw-bold small">学校メールアドレス</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            className="form-control-plaintext bg-light px-3 rounded border"
                            value={formData.email}
                            readOnly
                        />
                        <div className="form-text">※学校用メールアドレスは変更できません。</div>
                    </div>

                    {/* 外部メールアドレス（追加・修正が可能） */}
                    {/* 実装予定？：既卒生の期限通知として実装 */}
                    <div className="mb-4">
                        <label htmlFor="recoveryEmail" className="form-label fw-bold small">
                            外部メールアドレス（再設定用）
                        </label>
                        <input
                            type="email"
                            id="recoveryEmail"
                            name="recoveryEmail"
                            className="form-control"
                            placeholder="example@gmail.com"
                            value={formData.recoveryEmail}
                            onChange={handleChange}
                        />
                        <div className="form-text">
                            パスワードを忘れた際などの連絡用アドレスです。（設定・変更が可能です）
                        </div>
                    </div>

                    {/* 自己紹介 */}
                    <div className="mb-4">
                        <label htmlFor="introduction" className="form-label fw-bold small">自己紹介</label>
                        <textarea id="introduction" name="introduction" className="form-control" rows={4} placeholder="自己紹介を入力してください" value={formData.introduction} onChange={handleChange} />
                        <div className="form-text">自分について自由に紹介できます。</div>
                    </div>

                    <hr className="my-4" />

                    {/* パスワード再設定エリア */}
                    <h2 className="h6 fw-bold mb-3">パスワードの変更（変更する場合のみ入力）</h2>

                    <div className="mb-4">
                        <label htmlFor="password" className="form-label fw-bold small">新しいパスワード</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className="form-control"
                            placeholder="8文字以上で入力してください"
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="confirmPassword" className="form-label fw-bold small">新しいパスワード（確認用）</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            className="form-control"
                            placeholder="もう一度入力してください"
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                        />
                    </div>

                    {/* ボタン領域 */}
                    <div className="button-area d-flex justify-content-end gap-3 mt-5">
                        <Link to="/mypage" className="btn btn-outline-secondary action-btn">キャンセル</Link>
                        <button type="submit" className="btn btn-primary action-btn px-4">変更を保存する</button>
                    </div>
                </form>
            </section>
        </main>
    );
}