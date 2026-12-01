import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

function getSavedData() {
    try {
        return JSON.parse(sessionStorage.getItem('researchData') || 'null');
    } catch {
        return null;
    }
}

export default function ResearchDetail() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const from = searchParams.get('from');
    const savedData = getSavedData();

    const backPath = from === 'mypage' ? '/mypage' : '/';
    const backButtonLabel = from === 'mypage' ? 'マイページに戻る' : '一覧に戻る';

    const title = savedData?.title || 'タイトル';
    const group = savedData?.group || 'グループA';
    const year = savedData?.year || '2027年度';
    const overview = savedData?.overview || '卒業研究の内容をここに表示します。';
    const researchContent = savedData?.researchContent || '研究内容・画像など';
    const researchImage = savedData?.researchImage || '';
    const members = savedData?.members || [
        '山田花子',
        '山田花子',
        '山田花子',
        '山田花子',
        '山田花子'
    ];

    return (
        <main className="main-content">
            <div className="top-header">
                <h1 className="page-title">卒研詳細</h1>
                <Link to="/mypage" className="user-name text-decoration-none text-dark">
                    👤 ユーザー
                </Link>
            </div>

            <div className="content-card">
                <button
                    type="button"
                    onClick={() => navigate(backPath)}
                    className="back-link border-0 bg-transparent p-0 mb-3"
                >
                    ← {from === 'mypage' ? 'マイページに戻る' : '戻る'}
                </button>

                <div className="research-image overflow-hidden">
                    {researchImage ? (
                        <img
                            src={researchImage}
                            alt={title}
                            className="w-100 h-100 object-fit-cover"
                        />
                    ) : (
                        '画像など'
                    )}
                </div>

                <h2 className="research-title mb-2 mt-3">
                    {title}
                </h2>

                <p className="text-secondary small mb-4">
                    {group} {year}卒業研究
                </p>

                <div className="mb-4">
                    <h3 className="section-label">
                        研究概要
                    </h3>
                    <div className="border rounded-2 p-3">
                        {overview}
                    </div>
                </div>

                <div className="mb-4">
                    <h3 className="section-label">
                        メンバー
                    </h3>
                    <div className="member-list">
                        {members.map((member, index) => (
                            <span key={index} className="member">
                                👤 {member}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="research-description">
                    {researchContent}
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 flex-wrap">
                    <Link to={backPath} className="btn btn-outline-secondary">
                        {backButtonLabel}
                    </Link>
                    <Link to="/research-edit" className="btn btn-primary">
                        編集する
                    </Link>
                </div>
            </div>
        </main>
    );
}