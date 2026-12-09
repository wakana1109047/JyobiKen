package com.example.jyobiken.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
        @NotBlank(message = "名前は必須です")
        @Size(max = 50, message = "名前は50文字以内で入力してください") String name,
        @NotBlank(message = "ユーザーIDは必須です")
        @Pattern(regexp = "^[a-zA-Z0-9_]{3,30}$", message = "ユーザーIDは半角英数字とアンダースコアで3〜30文字にしてください")
        String username,
        @NotBlank(message = "メールアドレスは必須です")
        @Email(message = "正しいメールアドレスを入力してください")
        @Size(max = 255, message = "メールアドレスは255文字以内で入力してください") String email,
        @Size(max = 1000, message = "自己紹介は1000文字以内で入力してください") String introduction,
        @Size(max = 1_000_000, message = "プロフィール画像のサイズが大きすぎます")
        @Pattern(regexp = "^$|^data:image/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$",
                message = "プロフィール画像はJPGまたはPNG形式で指定してください")
        String profileImage) {
}
