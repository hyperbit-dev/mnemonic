import { Network, Versions } from '@hyperbitjs/chains';
import CoinKey from '@hyperbitjs/coinkey';
import HDKey from '@hyperbitjs/hdkey';

export const languages: Record<Language, { name: string; label: string }> = {
  chinese_simplified: { name: 'Chinese Simplified', label: '简体中文' },
  english: { name: 'English', label: 'English' },
  japanese: { name: 'Japanese', label: '日本語' },
  spanish: { name: 'Spanish', label: 'Español' },
  italian: { name: 'Italian', label: 'Italiano' },
  french: { name: 'French', label: 'Français' },
  korean: { name: 'Korean', label: '한국어' },
  czech: { name: 'Czech', label: 'Čeština' },
  portuguese: { name: 'Portuguese', label: 'Português' },
  chinese_traditional: { name: 'Chinese Traditional', label: '繁體中文' },
};

export type Language =
  | 'chinese_simplified'
  | 'english'
  | 'japanese'
  | 'spanish'
  | 'italian'
  | 'french'
  | 'korean'
  | 'czech'
  | 'portuguese'
  | 'chinese_traditional';

export type MnemonicNetwork = Omit<Network, 'MainNetBasic'> & {
  versions: Versions;
};

export type Options = {
  /**
   * Set of strings that will generate private and public keys for wallet/address.
   * @example
   * // seed sock milk update focus rotate barely fade car face mechanic mercy
   */
  mnemonic?: string;
  /**
   * Network object containing information about the blockchain. See [@hyperbitjs/chains](https://github.com/hyperbit-dev/chains).
   * @example
   * import { btc } from '@hyperbitjs/chains';
   * new Mnemonic({network: btc.mainnet});
   */
  network?: MnemonicNetwork;
  /**
   * Additional word/string to securely your mnemonic string.
   */
  passphrase?: string;
  /**
   * Language word list used to generate mnemonic string.
   */
  language?: Language;
  /**
   * @deprecated
   * https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki#account
   * Default = 0 for discovering all wallet addresses starting from the root.
   */
  account?: number;
  /**
   * Entropy strength in bits for mnemonic generation (128-256, divisible by 32).
   * Default is 128 (12 words). Use 256 for 24 words.
   * @example
   * new Mnemonic({ strength: 256 }); // Generates 24-word mnemonic
   */
  strength?: number;
};

export type ToSeedOptions = {
  mnemonic?: string;
  passphrase?: string;
};

export type GenerateAddresses = {
  count?: number;
  index?: number;
  account?: number;
};

export type GenerateAddressSet = {
  external: Address;
  change: Address;
};

export type Address = {
  privateKey: string;
  publicKey: string;
  address: string;
  compressed: boolean;
  path: string;
  wif: string;
};

export type Inspect = {
  hdKey: HDKey;
  coinKey: CoinKey;
  passphrase?: string;
  mnemonic: string;
  network: MnemonicNetwork;
  seed?: Buffer;
  words: string[];
  hexString?: string;
  entropy?: string;
};

export type EncryptedObject = {
  hdkey: string;
  coinKey: string;
  passphrase?: string;
  mnemonic: string;
  words: string;
};

/**
 * Shape returned by {@link Mnemonic.decrypt}. `hdkey`/`coinKey` are the
 * decrypted serializations (plain objects — class prototypes are not
 * preserved through encrypt/decrypt); reconstruct via
 * `HDKey.fromJSON`/`HDKey.fromExtendedKey` and `CoinKey` as needed.
 */
export type DecryptedMnemonic = {
  hdkey: unknown;
  coinKey: unknown;
  passphrase?: string;
  mnemonic: string;
  words: string[];
};
