"use client";

import Image from "next/image";
import { Field, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ACCOUNT_TYPE_LOGOS } from "@/lib/constants";
import { AccountType } from "@/lib/schemas";
import { formatAccountType } from "@/lib/utils";

const SERVICES = Object.values(AccountType);

interface ServicePickerProps {
    value?: AccountType;
    onChange: (type: AccountType) => void;
    disabled?: boolean;
    /** Radio group name, unique per rendered picker. */
    name: string;
}

export function ServicePicker({ value, onChange, disabled, name }: ServicePickerProps) {
    return (
        <RadioGroup
            aria-label="Debrid service"
            name={name}
            value={value ?? ""}
            onValueChange={(type) => onChange(type as AccountType)}
            disabled={disabled}
            className="gap-2 sm:grid-cols-2">
            {SERVICES.map((type) => (
                <FieldLabel key={type} htmlFor={`${name}-${type}`} className="cursor-pointer *:data-[slot=field]:p-3">
                    <Field orientation="horizontal">
                        <FieldTitle className="gap-2.5">
                            <Image
                                src={ACCOUNT_TYPE_LOGOS[type]}
                                alt=""
                                width={20}
                                height={20}
                                className="size-5 shrink-0 rounded-sm"
                                unoptimized
                            />
                            {formatAccountType(type)}
                        </FieldTitle>
                        <RadioGroupItem id={`${name}-${type}`} value={type} />
                    </Field>
                </FieldLabel>
            ))}
        </RadioGroup>
    );
}
