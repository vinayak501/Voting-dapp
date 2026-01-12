import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { Keypair, PublicKey } from '@solana/web3.js'
import { Counter } from '../target/types/counter'
import {Voting} from '../target/types//voting'; 
import idl from "../target/idl/voting.json";
import { BankrunProvider, startAnchor } from "anchor-bankrun";
import { buffer } from 'stream/consumers';

const votingAddress = new PublicKey("Count3AcZucFDPSFBAeHkQ6AvttieKUkyJ8HiQGhQwe");

describe('voting', () => {

  let context;
  let provider;
  let votingProgram;

  beforeEach(async () => {
    context = await startAnchor("", [{name:"voting",programId:votingAddress}], []);
    provider = new BankrunProvider(context);

    votingProgram = new Program<Voting>(
      idl,
      provider,
    );
  })

  test("Initialize Poll" , async () => {
    await votingProgram.methods.initializePoll(
      new anchor.BN(1),
      new anchor.BN(0),
      new anchor.BN(1868149031),
      "what is your fav type of peanut butter?"
    ).rpc();

    const [pollAddress] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("poll"), // Add this prefix!
        new anchor.BN(1).toArrayLike(Buffer, 'le', 8)
      ],
      votingAddress
    )

    const poll = await votingProgram.account.poll.fetch(pollAddress);
    console.log(poll);

    expect(poll.pollId.toNumber()).toEqual(1);
    expect(poll.pollDescription).toEqual("what is your fav type of peanut butter?");
    expect(poll.pollStart.toNumber()).toBeLessThan(poll.pollEnd.toNumber());
  });

  it("initialize candidate",async () => {
    await votingProgram.methods.initializeCandidate(
      "Smooth",
      new anchor.BN(1),
    ).rpc();

    await votingProgram.methods.initializeCandidate(
      "Crunchy",
      new anchor.BN(1),
    ).rpc();
  });

  it("vote" ,async () => {

  })
})

