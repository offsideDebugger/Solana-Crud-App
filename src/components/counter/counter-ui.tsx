'use client'
import { useState } from 'react'
import { Keypair, PublicKey } from '@solana/web3.js'
import { useMemo } from 'react'
import { ExplorerLink } from '../cluster/cluster-ui'
import { useCounterProgram, useCounterProgramAccount } from './counter-data-access'
import { ellipsify } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { useWallet } from '@solana/wallet-adapter-react'

export function CounterCreate() {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const { createEntry } = useCounterProgram()
  const { publicKey } = useWallet();

  const isFormValid = title.length > 0 && message.length > 0 && publicKey;

  const handleSubmit = () => {
    if (isFormValid && publicKey) {
      createEntry.mutateAsync({ title, message, owner: publicKey });
    }
  };

  if (!publicKey) {
    return (
      <p>Please connect your wallet to create a journal entry.</p>
    );
  }



  return (
    <div>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className='input border border-gray-300 w-full max-w-xs rounded-md p-2' />
      <textarea  value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message" className='textarea textarea-bordered border-gray-300  w-full max-w-xs rounded-md p-2' />
      <div>
        <Button onClick={handleSubmit} disabled={createEntry.isPending || !isFormValid} className='mt-2 px-4 py-2 rounded-md bg-black  text-white hover:bg-blue-600 disabled:opacity-50'>
          Create {createEntry.isPending && '...'}
        </Button>
      
      </div>
    </div>
  )
}

export function CounterList() {
  const { accounts, getProgramAccount } = useCounterProgram()

  if (getProgramAccount.isLoading) {
    return <span className="loading loading-spinner loading-lg"></span>
  }
  if (!getProgramAccount.data?.value) {
    return (
      <div className="alert alert-info flex justify-center">
        <span>Program account not found. Make sure you have deployed the program and are on the correct cluster.</span>
      </div>
    )
  }
  return (
    <div className={'space-y-6'}>
      {accounts.isLoading ? (
        <span className="loading loading-spinner loading-lg"></span>
      ) : accounts.data?.length ? (
        <div className="grid md:grid-cols-2 gap-4">
          {accounts.data?.map((account) => (
            <CounterCard key={account.publicKey.toString()} account={account.publicKey} />
          ))}
        </div>
      ) : (
        <div className="text-center">
          <h2 className={'text-2xl'}>No accounts</h2>
          No accounts found. Create one above to get started.
        </div>
      )}
    </div>
  )
}

function CounterCard({ account }: { account: PublicKey }) {
  const { accountQuery, updateEntry, deleteEntry } = useCounterProgramAccount({ account });
  const { publicKey } = useWallet();

  const [message, setMessage] = useState('');
  const title=accountQuery.data?.title || '';
  const isFormValid = message.length > 0 && publicKey;

  const handleSubmit = () => {
    if (isFormValid && publicKey && title) {
      updateEntry.mutateAsync({ title, message, owner: publicKey });
    }
  };

  if (!publicKey) {
    return (
      <p>Please connect your wallet to create a journal entry.</p>
    );
  }

  return accountQuery.isLoading ? (
    <span className="loading loading-spinner loading-lg"></span>
  ): (
    <Card>
      <CardHeader>
        <CardTitle onClick={() => accountQuery.refetch()}>Journal: {accountQuery.data?.title}</CardTitle>
        <CardDescription>
          Account: <ExplorerLink path={`account/${account}`} label={ellipsify(account.toString())} />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-gray-500 w-full max-w-xs">{accountQuery.data?.message}</p>
        <textarea  value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message" className='textarea textarea-bordered border-gray-300  w-full max-w-xs rounded-md p-2 mt-50' />
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={handleSubmit}
            disabled={updateEntry.isPending || !isFormValid}
          >
            Update
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (
                  !window.confirm(
                    "Are you sure you want to close this account?"
                  )
                ) {
                  return;
                }
                const title = accountQuery.data?.title;
                if (title) {
                  return deleteEntry.mutateAsync(title);
                }
            }}
            disabled={deleteEntry.isPending}
          >
            Close
          </Button>
        </div>
      </CardContent>
    </Card>
  )

}
