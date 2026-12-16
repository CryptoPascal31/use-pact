import { jsx as _jsx } from "react/jsx-runtime";
import { createClient, getHostUrl, Pact } from '@kadena/client';
import { createContext, useContext, useMemo } from 'react';
import { hash } from 'stable-hash-x';
import useSWR from 'swr';
import useSWRImmutable from 'swr/immutable';
const LOCAL_GAS_LIMIT = 150_000;
const PactContext = createContext(undefined);
export const LocalPactProvider = ({ children, endPoint, network, defaultChain }) => {
    const client = useMemo(() => createClient(getHostUrl(endPoint)), [endPoint]);
    const networkKey = hash([endPoint, network]);
    return (_jsx(PactContext, { value: { client, network, networkKey, defaultChain }, children: children }));
};
export const usePactContext = () => {
    const context = useContext(PactContext);
    if (!context) {
        throw new Error('Only In Provider');
    }
    return context;
};
export const useClient = () => {
    const { client } = usePactContext();
    return client;
};
export const useDefaultChainId = () => {
    const { defaultChain } = usePactContext();
    return defaultChain;
};
export const useNetwork = () => {
    const { network } = usePactContext();
    return network;
};
function local_check(client, cmd, options) {
    return client.local(cmd, options)
        .then((resp) => {
        if (resp?.result?.status !== 'success') {
            console.warn(resp);
            throw Error(`Error in local call:${resp?.result?.error?.message}`);
        }
        else
            return resp.result.data;
    });
}
function local_pact(client, pact_code, network, chain) {
    const cmd = Pact.builder
        .execution(pact_code)
        .setMeta({ chainId: chain, gasLimit: LOCAL_GAS_LIMIT })
        .setNetworkId(network)
        .createTransaction();
    return local_check(client, cmd, { signatureVerification: false, preflight: false });
}
export function useLocalPact(code, options, chain) {
    const { client, networkKey, network, defaultChain } = usePactContext();
    const _chain = chain ?? defaultChain;
    return useSWR(code ? ["/pact", code, networkKey, _chain] : null, x => local_pact(client, x[1], network, x[3]), options);
}
export function useLocalPactImmutable(code, chain) {
    const { client, networkKey, network, defaultChain } = usePactContext();
    const _chain = chain ?? defaultChain;
    return useSWRImmutable(code ? ["/pactI", code, networkKey, _chain] : null, x => local_pact(client, x[1], network, x[3]));
}
export function useLocalPactImmutableSuspense(code, chain) {
    const { client, networkKey, network, defaultChain } = usePactContext();
    const _chain = chain ?? defaultChain;
    return useSWRImmutable(code ? ["/pactIS", code, networkKey, _chain] : null, x => local_pact(client, x[1], network, x[3]), { suspense: true });
}
