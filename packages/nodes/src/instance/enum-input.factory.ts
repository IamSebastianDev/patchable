type EnumInput<T extends string> = {
  readonly options: readonly T[];
  readonly assign: (option: T) => void;
};

/**
 * An `enum` input. Looking the name up in the options is what narrows it to the
 * type Web Audio expects.
 */
export const enumInput = <T extends string>({ options, assign }: EnumInput<T>) => ({
  set: (value: number | string) => {
    assign(options.find((option) => option === value)!);
  },
});
