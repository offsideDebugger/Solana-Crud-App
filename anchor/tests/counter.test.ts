import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { Keypair } from '@solana/web3.js'
import { Crud } from '../target/types/crud'

describe('counter', () => {
  // Configure the client to use the local cluster.
  const provider = anchor.AnchorProvider.env()
  anchor.setProvider(provider)
  // const _payer = provider.wallet as anchor.Wallet

  // const _program = anchor.workspace.Counter as Program<Crud>

  // const _counterKeypair = Keypair.generate()

})