
// ========================================
// 01 Firebaseの機能を読み込む
// ========================================

import { initializeApp }
    from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getDatabase, ref, push, set, onChildAdded }
    from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


// ========================================
// 02 Firebaseの設定
// ========================================

// (注）提出時削除

const firebaseConfig = {
// 削除
};

// ========================================
// 03 Firebaseに接続する
// ========================================

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);// ← 追加：Realtime Database に接続
const dbRef = ref(db, "discoveries"); // ← 追加：DB内の "discoberies" を使う

console.log("Firebase初期化完了");


// ========================================
// 04 投稿件数を管理する
// ========================================

let postCount = 0;


// ========================================
// 05 投稿ボタンを押したときの処理
// ========================================

$("#send").on("click", function () {

    // 入力された値を取得する
    const name = $("#name").val().trim();
    const action = $("#action").val().trim();
    const discovery = $("#discovery").val().trim();


    // 入力漏れをチェックする
    if (name === "" || action === "" || discovery === "") {

        alert("すべての項目を入力してください。");
        return;

    }


    // 3つの情報をオブジェクトにまとめる
    const post = {
        name: name,
        action: action,
        discovery: discovery
    };

    console.log("送信するデータ", post);


    // 連続投稿を防ぐ
    $("#send").prop("disabled", true);
    $("#status").text("投稿中...");


    // Firebaseにデータを保存する
    const newPostRef = push(dbRef);// ← 追加：Realtime Database に新しいデータを作る

    set(newPostRef, post)// ← 追加：Realtime Database にデータを送信

        .then(function () {

            // 保存に成功した場合
            $("#status").text("発見を共有しました！");

            // 入力欄を空にする
            $("#action").val("");
            $("#discovery").val("");

            // ボタンを再び押せる状態にする
            $("#send").prop("disabled", false);

        })

        .catch(function (error) {

            // 保存に失敗した場合
            console.error("投稿エラー", error);

            $("#status").text("投稿に失敗しました。");

            $("#send").prop("disabled", false);

        });

});


// ========================================
// 06 Firebaseからデータを受信する
// ========================================

onChildAdded(dbRef, function (data) {

    // Firebaseから受け取ったデータを取得する
    const post = data.val();
    const key = data.key;

    console.log("受信したデータ", post);
    console.log("データのキー", key);


    // 想定したデータ形式か確認する
    if (!post ||
        typeof post.name !== "string" ||
        typeof post.action !== "string" ||
        typeof post.discovery !== "string") {

        return;

    }


    // 投稿カードを作成する
    const card = $("<article>").addClass("card post-card");

    const name = $("<p>")
        .addClass("post-name")
        .text(post.name);

    const actionLabel = $("<p>")
        .addClass("post-label")
        .text("試したこと");

    const action = $("<p>")
        .addClass("post-action")
        .text(post.action);

    const discoveryLabel = $("<p>")
        .addClass("post-label")
        .text("意外な発見");

    const discovery = $("<p>")
        .addClass("post-discovery")
        .text(post.discovery);


    // 各要素をカードの中に追加する
    card.append(name);
    card.append(actionLabel);
    card.append(action);
    card.append("<hr>");
    card.append(discoveryLabel);
    card.append(discovery);


    // 最新の投稿を一番上に表示する
    $("#output").prepend(card);


    // 投稿がない場合のメッセージを消す
    $("#empty").hide();


    // 投稿件数を増やす
    postCount = postCount + 1;

    $("#count").text(postCount);

}, function (error) {

    // データの受信に失敗した場合
    console.error("受信エラー", error);

    $("#empty").text("投稿を読み込めませんでした。");

});
