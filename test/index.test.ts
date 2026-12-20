import Mnemonic, { DecryptedMnemonic } from '../src';
import HDKey from '@hyperbitjs/hdkey';
import CoinKey from '@hyperbitjs/coinkey';
import { ltc } from '@hyperbitjs/chains';

const ABANDON_PHRASE =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

describe('Mnemonic', () => {
  describe('Initialization', () => {
    it('should initialize the class', () => {
      const m = new Mnemonic();
      expect(m).toBeDefined();
    });

    it('should return mainnet Bitcoin network by default', () => {
      const m = new Mnemonic();
      const inspect = m.inspect();
      expect(inspect.network.name).toBe('Bitcoin');
    });

    it('should initialize with custom network', () => {
      const m = new Mnemonic({ network: ltc.mainnet });
      const inspect = m.inspect();
      expect(inspect.network.name).toBe('Litecoin');
    });
  });

  describe('Mnemonic Generation', () => {
    it('should generate a new mnemonic if not provided', () => {
      const m = new Mnemonic();
      const inspect = m.inspect();
      expect(inspect.words.length).toBe(12);
    });

    it('should generate 24-word mnemonic with strength 256', () => {
      const m = new Mnemonic({ strength: 256 });
      const inspect = m.inspect();
      expect(inspect.words.length).toBe(24);
    });
  });

  describe('Validation', () => {
    it('should validate correct mnemonic', () => {
      const m = new Mnemonic();
      expect(m.isValid()).toBe(true);
    });

    it('should reject an invalid mnemonic', () => {
      expect(() => new Mnemonic({ mnemonic: 'not a real phrase' })).toThrow(
        'Invalid mnemonic phrase'
      );
      expect(Mnemonic.isValid('abandon abandon abandon')).toBe(false);
    });
  });

  describe('Entropy strength', () => {
    it('should reject invalid strength values', () => {
      for (const strength of [64, 100, 264, 132, 1.5]) {
        expect(() => Mnemonic.generateMnemonic('english', strength)).toThrow(
          'Entropy strength'
        );
      }
    });

    it('should accept valid strengths', () => {
      expect(Mnemonic.generateMnemonic('english', 128).split(' ')).toHaveLength(12);
      expect(Mnemonic.generateMnemonic('english', 192).split(' ')).toHaveLength(18);
      expect(Mnemonic.generateMnemonic('english', 256).split(' ')).toHaveLength(24);
    });
  });

  describe('BIP39/BIP44 known-answer', () => {
    it('should derive the canonical first address for the abandon phrase', () => {
      const m = new Mnemonic({ mnemonic: ABANDON_PHRASE });
      const addr = m.generateAddress("m/44'/0'/0'/0/0");
      // Canonical BIP39 test vector (empty passphrase, Bitcoin mainnet)
      expect(addr.address).toBe('1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA');
    });

    it('should produce a 64-byte seed matching the BIP39 vector', () => {
      const m = new Mnemonic({ mnemonic: ABANDON_PHRASE });
      expect(m.toHexString()).toBe(
        '5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4'
      );
    });
  });

  describe('inspect', () => {
    it('should return usable HDKey and CoinKey instances', () => {
      const m = new Mnemonic();
      const i = m.inspect();
      expect(i.hdKey).toBeInstanceOf(HDKey);
      expect(i.coinKey).toBeInstanceOf(CoinKey);
      expect(typeof i.hdKey.derive).toBe('function');
      expect(i.hdKey.privateExtendedKey).toBe(
        m.getHDPrivateKey().privateExtendedKey
      );
    });

    it('should return independent copies', () => {
      const m = new Mnemonic();
      const i = m.inspect();
      i.words.push('tampered');
      expect(m.getWords()).not.toContain('tampered');
      if (i.seed) i.seed.fill(0);
      expect(m.toHexString()).not.toBe('0'.repeat(128));
    });
  });

  describe('generateAddresses', () => {
    it('should generate count pairs starting at index', () => {
      const m = new Mnemonic({ mnemonic: ABANDON_PHRASE });
      const pairs = m.generateAddresses({ count: 3, index: 2 });
      expect(pairs).toHaveLength(3);
      expect(pairs[0].external.path).toBe("m/44'/0'/0'/0/2");
      expect(pairs[0].change.path).toBe("m/44'/0'/0'/1/2");
      expect(pairs[2].external.path).toBe("m/44'/0'/0'/0/4");
      expect(pairs[0].external.address).toBeTruthy();
      expect(pairs[0].external.wif).toBeTruthy();
    });

    it('should default to a single pair at index 0', () => {
      const m = new Mnemonic({ mnemonic: ABANDON_PHRASE });
      const pairs = m.generateAddresses({});
      expect(pairs).toHaveLength(1);
      expect(pairs[0].external.path).toBe("m/44'/0'/0'/0/0");
    });
  });

  describe('Seed Generation', () => {
    it.skip('should generate seed from mnemonic', () => {
      const m = new Mnemonic();
      const seed = m.toSeed();
      expect(seed).toBeDefined();
      expect(seed.length).toBe(64);
    });
  });

  describe('Encryption', () => {
    it('should reject an empty passphrase', async () => {
      const m = new Mnemonic();
      await expect(m.encrypt('')).rejects.toThrow('non-empty passphrase');
      // @ts-expect-error - runtime guard for JS callers passing undefined
      await expect(m.encrypt(undefined)).rejects.toThrow('non-empty passphrase');
    });

    it('should round-trip encrypt/decrypt with a passphrase', async () => {
      const m = new Mnemonic();
      const encrypted = await m.encrypt('correct horse battery staple');
      const decrypted = (await m.decrypt(
        encrypted,
        'correct horse battery staple'
      )) as DecryptedMnemonic;
      expect(decrypted.mnemonic).toBe(m.inspect().mnemonic);
    });
  });
});
