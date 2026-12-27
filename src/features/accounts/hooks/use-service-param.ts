import { parseAsStringEnum, useQueryState } from "nuqs";
import { AccountType } from "@/lib/schemas";

/** The chosen service, in the URL so that back undoes the choice and it survives a trip to the service's site */
export function useServiceParam() {
    return useQueryState("service", parseAsStringEnum<AccountType>(Object.values(AccountType)));
}
