<?php

abstract class Controller_Base extends Controller
{
    /**
     * POST に含まれる CSRF トークンを検証する。
     * 欠落・不一致のときはメッセージを表示して処理を中断する。
     */
    protected function require_csrf()
    {
        $input = json_decode(
            file_get_contents('php://input'),
            true
        );

        // Ajax（todo.js）は JSON の csrf_token、
        // フォーム（Form::csrf()）は fuel_csrf_token で送ってくる
        $token = $input['csrf_token']
            ?? Input::post(Config::get('security.csrf_token_key', 'fuel_csrf_token'));

        if (!$token || !Security::check_token($token)) {
            // 呼び出し側は戻り値を見ていないため、ここで403を返して処理を止める。
            // （return だけだと、トークンが不正でも後続の処理が実行されてしまう）
            Response::forge(
                json_encode([
                    'success' => false,
                    'message' => 'CSRFトークンがありません'
                ]),
                403,
                [
                    'Content-Type' => 'application/json'
                ]
            )->send(true);
            exit;
        }
    }
}
