import { ChainId, IClient } from '@kadena/client';
import { ReactNode } from 'react';
import { SWRConfiguration } from 'swr';
type PactContextType = {
    client: IClient;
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
export declare const LocalPactProvider: ({ children, endPoint, network, defaultChain }: PactProviderProps) => import("react").JSX.Element;
export declare const usePactContext: () => PactContextType;
export declare const useClient: () => IClient;
export declare const useDefaultChainId: () => ChainId;
export declare const useNetwork: () => string;
export declare function useLocalPact(code: string | null, options?: SWRConfiguration, chain?: ChainId): import("swr").SWRResponse<string | number | boolean | import("@kadena/types").IPactInt | import("@kadena/types").IPactDecimal | Date | import("@kadena/types").PactValue[] | Record<string, any>, any, SWRConfiguration | undefined>;
export declare function useLocalPactImmutable(code: string | null, chain?: ChainId): import("swr").SWRResponse<string | number | boolean | import("@kadena/types").IPactInt | import("@kadena/types").IPactDecimal | Date | import("@kadena/types").PactValue[] | Record<string, any>, any, any>;
export declare function useLocalPactImmutableSuspense(code: string | null, chain?: ChainId): import("swr").SWRResponse<string | number | boolean | import("@kadena/types").IPactInt | import("@kadena/types").IPactDecimal | Date | import("@kadena/types").PactValue[] | Record<string, any>, any, {
    suspense: true;
}>;
export {};
