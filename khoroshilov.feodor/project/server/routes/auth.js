import {Router as createRouter} from 'express';
import {readJson} from '../lib/data.js';

export const authRouter = createRouter();

function publicUser(user) {
  return {id: user.id, username: user.username, name: user.name};
}

authRouter.post('/login', async (req, res, next) => {
  try {
    const {username, password} = req.body ?? {};
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      res.status(400).json({message: 'Введите логин и пароль'});
      return;
    }
    const users = await readJson('users.json');
    const user = users.find(
      (u) => u.username === username.trim() && u.password === password,
    );
    if (!user) {
      res.status(401).json({
        message:
          'Такого пользователя нет, возможно, неправильный логин или пароль — проверьте данные',
      });
      return;
    }
    req.session.userId = user.id;
    res.json({user: publicUser(user)});
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie('gadget-hub.sid');
    res.status(204).end();
  });
});

authRouter.get('/auth/me', async (req, res, next) => {
  try {
    if (!req.session.userId) {
      res.status(401).json({message: 'Пользователь не авторизован'});
      return;
    }
    const users = await readJson('users.json');
    const user = users.find((u) => u.id === req.session.userId);
    if (!user) {
      req.session.destroy(() => {});
      res.status(401).json({message: 'Пользователь не авторизован'});
      return;
    }
    res.json({user: publicUser(user)});
  } catch (err) {
    next(err);
  }
});
