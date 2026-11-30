import express, { Router } from 'express';
import { AddressInfo } from 'net';
import jwt from 'jsonwebtoken';
import { UserModel } from '../User/User.model';

// Starts one router on a free port, the way server.ts mounts it,
// so tests can call it over real HTTP.
export const startTestApp = async (path: string, router: Router) => {
  const app = express();
  app.use(express.json());
  app.use(path, router);

  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}${path}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};

// Saves a user with the given roles and returns the Authorization header
// that logs them in (the same JWT the app uses, signed with the test secret).
export const loginAs = async (roles: string[]) => {
  const email = `${roles.join('-')}-${Date.now()}-${Math.random()}@test.local`;
  await UserModel.create({
    name: 'Test',
    lastname: 'User',
    email,
    phone: 123456789,
    password: 'not-used',
    job: 'test',
    img: 'test.png',
    roles,
  });
  const token = jwt.sign({ sub: email }, process.env.JWT_SECRET);
  return { Authorization: `Bearer ${token}` };
};
