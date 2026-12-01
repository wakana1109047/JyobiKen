import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function ProfileEdit() {
    const navigate = useNavigate();
    const imageInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: '山田 太郎',
        userId: 'yamada_taro',
        email: 'example@example.com',
        introduction: 'よろしくお願いします！'
    });

    const [imagePreview, setImagePreview] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImagePreview(event.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleClearImage = () => {
        setImagePreview(null);
        if (imageInputRef.current) {
            imageInputRef.current.value = '';
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        alert('プロフィールを保存しました。');
        navigate('/mypage');
    };

    return (
        <main className="main-content">
            <div className="top-header">
                <h1 className="page-title">プロフィール編集</h1>
                <Link to="/mypage" className="user-name text-decoration-none text-dark">
                    👤 ユーザー
                </Link>
            </div>

            <Link to="/mypage" className="back-link text-decoration-none small text-primary mb-3 d-inline-block">
                ← マイページに戻る
            </Link>

            <section className="content-card">
                <form onSubmit={handleSubmit}>
                    <div className="profile-image-area text-center mb-4">
                        <div className="profile-image mx-auto mb-3 position-relative">
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="プロフィールプレビュー"
                                    className="w-100 h-100 object-fit-cover rounded-circle"
                                />
                            ) : (
                                <span>👤</span>
                            )}
                        </div>

                        <div className="d-inline-flex align-items-center gap-2">
                            <label htmlFor="profile-image-input" className="btn btn-outline-primary btn-sm mb-0">
                                画像を変更する
                            </label>
                            {imagePreview && (
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={handleClearImage}
                                    title="画像を取り消す"
                                >
                                    ✕ 取り消す
                                </button>
                            )}
                        </div>

                        <input
                            ref={imageInputRef}
                            type="file"
                            id="profile-image-input"
                            accept="image/*"
                            className="d-none"
                            onChange={handleImageChange}
                        />

                        <p className="form-text mt-2 mb-0">
                            JPG・PNG形式の画像を選択してください。
                        </p>
                    </div>

                    <hr className="mb-4" />

                    <div className="mb-4">
                        <label htmlFor="name" className="form-label fw-bold small">名前</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            className="form-control"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="user-id" className="form-label fw-bold small">ユーザーID</label>
                        <input
                            type="text"
                            id="user-id"
                            name="userId"
                            className="form-control"
                            value={formData.userId}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="email" className="form-label fw-bold small">メールアドレス</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            className="form-control"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="introduction" className="form-label fw-bold small">自己紹介</label>
                        <textarea
                            id="introduction"
                            name="introduction"
                            className="form-control"
                            rows={4}
                            placeholder="自己紹介を入力してください"
                            value={formData.introduction}
                            onChange={handleChange}
                        />
                        <div className="form-text">自分について自由に紹介できます。</div>
                    </div>

                    <div className="button-area d-flex justify-content-end gap-3 mt-5">
                        <Link to="/mypage" className="btn btn-outline-secondary">
                            キャンセル
                        </Link>

                        <button type="submit" className="btn btn-primary px-4">
                            変更を保存する
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}