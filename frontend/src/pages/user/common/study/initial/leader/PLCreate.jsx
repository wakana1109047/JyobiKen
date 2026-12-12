import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

// --------------------------------------------------
// 1. バリデーションスキーマ（バックエンドのリクエスト型と同等）
// --------------------------------------------------
const researchSchema = yup.object().shape({
    // title: yup.string().required('研究タイトルは必須です'),     // チーム名のみでOK
    // チーム名のルール
    group: yup.string()
        .label('グループ名')
        .required('${label}は必須です')
        .max(30, '${label}は${max}文字以内で入力してください'),

    // 卒業年次のルール
    year: yup.string()
        .label('卒業年次')
        .required('${label}は必須です'),

    // カテゴリーのルール
    category: yup.string()
        .label('カテゴリー')
        .required('${label}は必須です'),

    // 概要のルール
    overview: yup.string()
        .label('研究概要')
        .required('${label}は必須です')
        .max(500, '${label}は${max}以内で入力してください'),

    // メンバーのルール  ※3人以上7人以下を検討（リーダーを含めて）。作成画面では上限人数のみ設定。
    members: yup.array()
        .of(
            yup.object().shape({
                name: yup.string(),
                role: yup.string().default('member') // デフォルトは 'member'
            })
        )
        .label('メンバー')
        // リーダー(1人) + メンバー(6人) = 7人
        .max(7, '${label}は${max}人以内にしてください')
        // 入力された配列から空文字（またはスペースのみ）の要素を除外して整形
        .transform((value) => {
            if (!Array.isArray(value)) return []
            return value.filter((item) => item && item.name && item.name.trim() !== '')
        })
        .default([]), // 0人でもエラーにせず空配列を許可

    researchContent: yup.string().default(''),
    researchImage: yup.string().default('')
})

// 保存済みデータを取得
function getSavedData() {
    try {
        return JSON.parse(sessionStorage.getItem('researchData') || 'null')
    } catch {
        return null
    }
}

export default function ResearchEdit() {
    const navigate = useNavigate()
    const savedData = getSavedData()

    // 年度リストの動的生成
    const currentYear = new Date().getFullYear()
    const yearOptions = Array.from({ length: 4 }, (_, i) => `${currentYear + i}年度`)

    // ログインユーザー名（バックエンド API 連携用の仮ステート）
    const [currentUser, setCurrentUser] = useState('test3')

    useEffect(() => {
        // バックエンド担当者の API 実装後にここを fetch 処理へ変更
        // async function fetchUser() {
        //     const res = await fetch('/api/me');
        //     const data = await res.json();
        //     setCurrentUser(data.name);
        // }
        // fetchUser();
    }, [])

    // 初期メンバーリストの生成
    const initialMembers = savedData?.members?.length
        ? savedData.members.map((m) => (typeof m === 'string' ? { name: m, role: 'member' } : m))
        : [{ name: currentUser, role: 'leader' }]

    // --------------------------------------------------
    // 2. フォーム状態の一括管理 (useStateの排除)
    // --------------------------------------------------
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(researchSchema),
        values: {
            title: savedData?.title || '',
            group: savedData?.group || '',
            year: savedData?.year || yearOptions[0],
            category: savedData?.category || 'system',
            overview: savedData?.overview || '',
            members: initialMembers,
            researchContent: savedData?.researchContent || '',
            researchImage: savedData?.researchImage || ''
        }
    })

    // 動的メンバー配列の操作
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'members'
    })

    // 画像ファイルの監視とプレビュー
    const researchImage = useWatch({
        control,
        name: 'researchImage'
    })

    const handleImageChange = (event) => {
        const file = event.target.files?.[0]
        if (!file || !file.type.startsWith('image/')) return

        const reader = new FileReader()
        reader.onload = (e) => setValue('researchImage', String(e.target?.result || ''))
        reader.readAsDataURL(file)
    }

    // --------------------------------------------------
    // 3. 送信処理（API送信を想定したクリーンなデータ処理）
    // --------------------------------------------------
    const onSubmit = (data) => {
        // メンバーが存在する場合、先頭の人を自動的に 'leader' に設定
        const updatedMembers = data.members.map((member, index) => ({
            ...member,
            role: index === 0 ? 'leader' : 'member' // 1人目をリーダー、それ以外をメンバーに設定
        }))

        const formattedData = {
            ...data,
            members: updatedMembers
        }

        try {
            // data.members は自動的に空文字が除外された状態になっている
            sessionStorage.setItem('researchData', JSON.stringify(formattedData))
            alert('卒業研究の内容を保存しました！')
            // この画面もグループ作成画面に合わせて修正
            navigate('/research-detail')
        } catch {
            alert('保存できませんでした。画像のサイズを小さくして再度お試しください。')
        }
    }

    return (
        <main className="main-content flex-grow-1 page-content research-edit-wrapper">
            <div className="content-card">
                <button
                    type="button"
                    onClick={() => navigate('/mypage')}
                    className="back-link border-0 bg-transparent p-0 mb-3"
                >
                    ← マイページに戻る
                </button>

                <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
                    {/* タイトル */}
                    {/*<div className="form-section">*/}
                    {/*    <label className="form-label">研究タイトル<span className="required">必須</span></label>*/}
                    {/*    <input type="text" className="form-control" placeholder="研究タイトルを入力してください" {...register('title')} />*/}
                    {/*    {errors.title && <p className="text-danger small mt-1">{errors.title.message}</p>}*/}
                    {/*</div>*/}

                    {/* グループ名 */}
                    <div className="form-section">
                        <label className="form-label">グループ名<span className="required">必須</span></label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="例: グループA"
                            {...register('group')}
                        />
                        {errors.group && <p className="text-danger small mt-1">{errors.group.message}</p>}
                    </div>

                    {/* 卒業年度 */}
                    <div className="form-section">
                        <label className="form-label">卒業年度<span className="required">必須</span></label>
                        <select className="form-select" {...register('year')}>
                            {yearOptions.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>

                    {/* カテゴリー */}
                    <div className="form-section">
                        <label className="form-label">カテゴリー<span className="required">必須</span></label>
                        <select className="form-select" {...register('category')}>
                            <option value="system">研究システム</option>
                            <option value="life">生活・暮らし</option>
                            <option value="other">その他</option>
                        </select>
                    </div>

                    {/* 研究概要 */}
                    <div className="form-section">
                        <label className="form-label">研究概要<span className="required">必須</span></label>
                        <textarea
                            className="form-control"
                            rows="5"
                            placeholder="卒業研究の内容を記載してください。"
                            {...register('overview')}
                        />
                        {errors.overview && <p className="text-danger small mt-1">{errors.overview.message}</p>}
                    </div>

                    {/* メンバー (動的リスト) */}
                    <div className="form-section">
                        <label className="form-label">メンバー</label>
                        {fields.map((field, index) => (
                            <div className="d-flex gap-2 member-input mb-2" key={field.id}>
                                <input
                                    type="text"
                                    className={`form-control ${index === 0 ? 'bg-light text-muted' : ''}`}
                                    placeholder={index === 0 ? 'リーダー（作成者）' : `メンバー名 ${index}`}
                                    {...register(`members.${index}.name`)}
                                    // 先頭（リーダー）は編集不可（メールアドレス欄の見た目・挙動）
                                    readOnly={index === 0}
                                />
                                {/* 2人目以降のみ削除ボタンを表示 */}
                                {index > 0 && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => remove(index)}
                                    >
                                        削除
                                    </button>
                                )}
                            </div>
                        ))}

                        {/* メンバー追加ボタン */}
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm mt-2"
                            onClick={() => append({ name: '', role: 'member' })}
                            disabled={fields.length >= 7} // リーダー1人 + メンバー6人 = 7人で上限
                        >
                            ＋ メンバーを追加
                        </button>

                        {/* 上限に達した時のヒントメッセージ */}
                        {fields.length >= 7 && (
                            <p className="text-muted small mt-1">
                                ※ メンバーは最大6人まで追加できます。
                            </p>
                        )}
                    </div>

                    {/* 新規グループ作成画面は、概要のみ。ここはカンプ登録用では？ */}
                    {/* 研究内容・制作物 */}
                    {/*<div className="form-section">*/}
                    {/*    <label className="form-label">研究内容・制作物</label>*/}
                    {/*    <textarea className="form-control" rows="5"*/}
                    {/*              placeholder="研究内容や制作物について入力してください。" {...register('researchContent')} />*/}
                    {/*</div>*/}

                    {/* 研究作品の画像 */}
                    <div className="form-section">
                        <label className="form-label">研究作品の画像</label>
                        <div className="image-preview">
                            {researchImage ? (
                                <img src={researchImage} alt="研究作品のプレビュー" className="preview-image" />
                            ) : (
                                <>
                                    <span className="image-preview-icon">🖼️</span>
                                    <span>研究作品の画像を選択してください</span>
                                </>
                            )}
                        </div>

                        <input
                            type="file"
                            className="form-control mt-3"
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                        {researchImage && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm mt-2"
                                onClick={() => setValue('researchImage', '')}
                            >
                                画像を削除
                            </button>
                        )}
                    </div>

                    {/* ボタン */}
                    <div className="d-flex justify-content-end gap-2 mt-4 flex-wrap">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => navigate('/research-detail')}
                        >
                            キャンセル
                        </button>
                        <button type="submit" className="btn btn-primary">
                            変更を保存
                        </button>
                    </div>
                </form>
            </div>
        </main>
    )
}