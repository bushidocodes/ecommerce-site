import bcrypt from 'bcryptjs';
import db from '../../db/index.js';
import User, { BCRYPT_ROUNDS } from './user.js';

describe('User', () => {
  beforeAll(() => db.didSync);

  describe('billingZip / shippingZip', () => {
    it('preserves a leading-zero zip code', async () => {
      const user = await User.create({
        name: 'dude',
        password: 'ok',
        billingZip: '01234',
        shippingZip: '01234',
      });
      expect(user.billingZip).toBe('01234');
      expect(user.shippingZip).toBe('01234');
    });

    it('accepts ZIP+4 format', async () => {
      const user = await User.create({
        name: 'dude',
        password: 'ok',
        billingZip: '01234-5678',
      });
      expect(user.billingZip).toBe('01234-5678');
    });

    it('rejects a non-zip string', async () => {
      await expect(
        User.create({ name: 'dude', password: 'ok', billingZip: 'ABCDE' })
      ).rejects.toMatchObject({ name: 'SequelizeValidationError' });
    });
  });

  describe('authenticate(plaintext: String) ~> Boolean', () => {
    it('resolves true if the password matches', async () => {
      const user = await User.create({ name: 'dude', password: 'ok' });
      expect(await user.authenticate('ok')).toBe(true);
    });

    it("resolves false if the password doesn't match", async () => {
      const user = await User.create({ name: 'dude', password: 'ok' });
      expect(await user.authenticate('not ok')).toBe(false);
    });
  });

  describe('password hashing cost', () => {
    it('hashes new passwords with the configured bcrypt cost', async () => {
      const user = await User.create({ name: 'dude', password: 'ok' });
      expect(bcrypt.getRounds(user.password_digest as string)).toBe(
        BCRYPT_ROUNDS
      );
      expect(BCRYPT_ROUNDS).toBeGreaterThanOrEqual(12);
    });

    it('still verifies an older cost-10 hash', async () => {
      const user = await User.create({ name: 'dude', password: 'ok' });
      user.set('password_digest', await bcrypt.hash('ok', 10));
      expect(await user.authenticate('ok')).toBe(true);
      expect(await user.authenticate('nope')).toBe(false);
    });
  });
});
