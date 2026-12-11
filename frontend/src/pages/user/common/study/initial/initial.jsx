import {Link} from "react-router-dom";

// 学科ごとの卒業年次を定義
const grad_options = {
    '高度情報工学科': '4',
    '総合システム工学科': '3',
    '情報システム科': '2',
}

// バックエンド担当者へ：invitations（招待件数）フィールドの登録をお願いします
// 研究生：初期コンポーネント
export default function Initial({ user, invitations = 0 }) {
    // 渡されている user データをブラウザのコンソールで確認
    console.log("Initialに渡されたuser:", user);

    // ユーザー情報がない場合は表示しない
    if (!user || !user.department || !user.schoolYear) {
        console.log("判定NG: データの不足", {
            department: user?.department,
            schoolYear: user?.schoolYear
        });
        return null;
    }

    // ユーザーの学科に対する「最終学年」を取得
    const finalGrade = grad_options[user.department]

    // 数値でも文字列でも安全に比較できるように String() で統一
    const isFinalYear = String(user.schoolYear) === String(finalGrade)

    // 卒業年次でない場合はコンポーネントを表示しない（非表示）
    if (!isFinalYear) {
        return null
    }

    // 招待が1件以上あるかどうか数値でチェック
    const hasInvitations = typeof invitations === 'number' && invitations > 0;

    return (
        <section className="content-card">
            <div className="card-body">
                <h5 className="card-title">卒業研究・グループ設定</h5>
                <div className="d-flex gap-2 mt-4">
                    <Link to="/pl-create">
                        <button className="btn btn-primary">作成</button>
                    </Link>
                    {/* 招待された場合のみ表示 */}
                    <Link to="/pl-detail">
                        {hasInvitations && (
                            <button className="btn btn-outline-success">加入</button>
                        )}
                    </Link>
                </div>
            </div>
        </section>
    )
}