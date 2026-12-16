import { LocalRequestBody } from '@kadena/chainweb-node-client';
import { ChainId, createClient, getHostUrl, IClient, Pact } from '@kadena/client';
import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import {hash} from 'stable-hash-x'
import useSWR, { SWRConfiguration } from 'swr';
import useSWRImmutable from 'swr/immutable';

const LOCAL_GAS_LIMIT=150_000;

type PactContextType = {
  client: IClient
  network: string;
  networkKey: string;
  defaultChain: ChainId;
};

export type PactProviderProps = {
  children: ReactNode;
  endPoint: string;
  network: string;
  defaultChain: ChainId;
};

const PactContext = createContext<PactContextType | undefined>(undefined);


export const LocalPactProvider = ({ children, endPoint, network, defaultChain}: PactProviderProps) => {

  const client = useMemo( () => createClient(getHostUrl(endPoint)), [endPoint])
  const networkKey = hash([endPoint, network])

  return (
    <PactContext value={{client, network, networkKey, defaultChain}} >
      {children}
    </PactContext>
  );
};

export const usePactContext = () => {
  const context = useContext(PactContext);
  if (!context) {
    throw new Error('Only In Provider');
  }
  return context;
};

export const useClient = () => {
  const {client} = usePactContext()
  return client
}

export const useDefaultChainId = () => {
  const {defaultChain} = usePactContext()
  return defaultChain

}

export const useNetwork = () => {
  const {network} = usePactContext()
  return network
}


function local_check(client: IClient, cmd:LocalRequestBody, options: any) {
  return client.local(cmd, options)
        .then((resp) => { if(resp?.result?.status !== 'success') {
                            console.warn(resp);
                            throw Error(`Error in local call:${resp?.result?.error?.message}`);
                          }
                          else
                            return resp.result.data;});
}

function local_pact(client: IClient, pact_code:string, network:string, chain:ChainId) {
  const cmd = Pact.builder
                  .execution(pact_code)
                  .setMeta({chainId:chain, gasLimit:LOCAL_GAS_LIMIT})
                  .setNetworkId(network)
                  .createTransaction();
  return local_check(client, cmd, {signatureVerification:false, preflight:false});
}

export function useLocalPact(code:string | null, options?:SWRConfiguration, chain?:ChainId)
{
  const {client, networkKey, network, defaultChain} = usePactContext()
  const _chain = chain ?? defaultChain
  return useSWR(code?["/pact", code, networkKey, _chain]:null, x  => local_pact(client, x[1], network, x[3]), options );
}

export function useLocalPactImmutable(code:string | null, chain?:ChainId)
{
  const {client, networkKey, network, defaultChain} = usePactContext()
  const _chain = chain ?? defaultChain
  return useSWRImmutable(code?["/pactI", code, networkKey, _chain]:null, x  => local_pact(client, x[1], network, x[3]));
}

export function useLocalPactImmutableSuspense(code:string | null, chain?:ChainId)
{
  const {client, networkKey, network, defaultChain} = usePactContext()
  const _chain = chain ?? defaultChain
  return useSWRImmutable(code?["/pactIS", code, networkKey, _chain]:null, x  => local_pact(client, x[1], network, x[3]), {suspense:true} );
}