'use client'

import { getCrudProgram, getCrudProgramId } from '@project/anchor'
import { useConnection } from '@solana/wallet-adapter-react'
import { Cluster , PublicKey, SystemProgram } from '@solana/web3.js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useCluster } from '../cluster/cluster-data-access'
import { useAnchorProvider } from '../solana/solana-provider'
import { useTransactionToast } from '../use-transaction-toast'
import { toast } from 'sonner'


interface createEntryArgs {
  title: string
  message: string
  owner: PublicKey
}

export function useCounterProgram() {
  const { connection } = useConnection()
  const { cluster } = useCluster()
  const transactionToast = useTransactionToast()
  const provider = useAnchorProvider()
  const programId = useMemo(() => getCrudProgramId(cluster.network as Cluster), [cluster])
  const program = useMemo(() => getCrudProgram(provider, programId), [provider, programId])

  const accounts = useQuery({
    queryKey: ['counter', 'all', { cluster }],
    queryFn: () => program.account.journalEntryState.all(),
  })

  const getProgramAccount = useQuery({
    queryKey: ['get-program-account', { cluster }],
    queryFn: () => connection.getParsedAccountInfo(programId),
  })

  const createEntry=useMutation<string,Error,createEntryArgs>({
  mutationKey:['journalEntry','create',{cluster}],
  mutationFn:async({title,message,owner})=>{
    return program.methods.createJournalEntry(title,message).rpc()
  },
  onSuccess:(signature)=>{
    transactionToast(signature);
     accounts.refetch()
  },
  onError:(error)=>{
    toast.error(error.message);
  }
})
 

  return {
    program,
    programId,
    accounts,
    getProgramAccount,
    createEntry
  }
}

export function useCounterProgramAccount({ account }: { account: PublicKey }) {
  const { cluster } = useCluster()
  const transactionToast = useTransactionToast()
  const { program, accounts, programId } = useCounterProgram()
  const provider = useAnchorProvider()
  const queryClient = useQueryClient()

  const accountQuery = useQuery({
    queryKey: ['counter', 'fetch', { cluster, account }],
    queryFn: () => program.account.journalEntryState.fetch(account),
  })



  const updateEntry= useMutation<string,Error,createEntryArgs>({
    mutationKey: ['journalEntry', 'update', { cluster }],
    mutationFn: async ({ message, title }) => {
      return program.methods.updateEntry( title,message).rpc()
    },
    onSuccess: (signature) => {
      transactionToast(signature)
       accounts.refetch()
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  const deleteEntry = useMutation({
    mutationKey: ['journalEntry', 'delete', { cluster }],
    mutationFn: async (title: string) => {
      return program.methods.deleteEntry(title).rpc()
    },
    onSuccess: (signature) => {
      transactionToast(signature)
      // Invalidate and refetch multiple queries
      queryClient.invalidateQueries({ queryKey: ['counter', 'all', { cluster }] })
      queryClient.invalidateQueries({ queryKey: ['counter', 'fetch', { cluster, account }] })
      accounts.refetch()
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  return {
    accountQuery,
    updateEntry,
    deleteEntry
  }
}
