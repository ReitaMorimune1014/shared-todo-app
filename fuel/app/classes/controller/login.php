<?php

class Controller_Login extends Controller_Base
{
    public function before()
    {
        parent::before();

        if (Session::get('user_id')) {
            Response::redirect('/groups');
            exit;
        }
    }

    public function action_index()
    {
        if (Input::method() === 'POST') {
            $this->require_csrf();

            $username = trim(Input::post('username'));
            $password = Input::post('password');
            $mode = Input::post('mode');

            if ($username === '' || $password === '') {
                Session::set_flash(
                    'error',
                    'ユーザー名とパスワードを入力してください'
                );

                return Response::redirect('/login');
            }

            $user = DB::select()
                ->from('users')
                ->where('username', '=', $username)
                ->execute()
                ->current();

            if ($mode === 'register') {
                if ($user) {
                    Session::set_flash(
                        'error',
                        '既に存在するユーザーです'
                    );

                    return Response::redirect('/login');
                }

                list($user_id, $rows) = DB::insert('users')
                    ->set([
                        'username' => $username,
                        'password' => password_hash(
                            $password,
                            PASSWORD_DEFAULT
                        ),
                    ])
                    ->execute();

                Session::set('user_id', $user_id);

                return Response::redirect('/groups');
            }

            if (
                $user &&
                password_verify($password, $user['password'])
            ) {
                Session::set('user_id', $user['id']);

                return Response::redirect('/groups');
            }

            Session::set_flash(
                'error',
                'ログインに失敗しました'
            );


            return Response::redirect('/login');
        }

        return View::forge('login/index', [
            'is_demo' => $this->is_demo_mode(),
        ]);
    }

    /**
     * デモ環境だけで使える「ゲストで試す」。
     * パスワードを人に渡さずに試してもらうため、
     * sql/demo_seed.sql で用意した guest ユーザーでログインさせる。
     */
    public function post_guest()
    {
        if (! $this->is_demo_mode()) {
            throw new HttpNotFoundException();
        }

        $this->require_csrf();

        $guest = DB::select('id')
            ->from('users')
            ->where('username', '=', 'guest')
            ->execute()
            ->current();

        if (! $guest) {
            Session::set_flash(
                'error',
                'ゲスト用のアカウントが見つかりません'
            );

            return Response::redirect('/login');
        }

        Session::set('user_id', $guest['id']);

        return Response::redirect('/groups');
    }
}
