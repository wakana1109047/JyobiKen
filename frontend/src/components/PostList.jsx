// mypage.jsxの投稿一覧のカードのコンポーネント
export default function PostList({ posts }) {
    // 投稿データが0件または未定義の場合の表示
    if (!posts || posts.length === 0) {
        return (
            <p className="text-secondary text-center py-4 mb-0">
                まだ投稿はありません。
            </p>
        );
    }

    // 1件以上ある場合の一覧表示
    return (
        <div className="row g-3">
            {posts.map((post) => (
                <div key={post.id} className="col-12 col-sm-6">
                    <article className="border rounded-3 p-3 h-100">
                        <div className="post-image">写真</div>
                        <h3 className="post-title">{post.groupName}</h3>
                        <p className="post-description mb-2">{post.description}</p>
                        {post.tags?.map((tag, index) => (
                            <span key={index} className="tag me-1">{tag}</span>
                        ))}
                    </article>
                </div>
            ))}
        </div>
    );
}
