type RuntimeExpected<Value> = Value extends (infer Item)[]
  ? RuntimeExpected<Item>[]
  : Value extends object
    ? { [Key in keyof Value]: RuntimeExpected<Value[Key]> } & Record<string, unknown>
    : Value;

export type CaseData<Data extends object> = {
  [Key in keyof Data]: Key extends 'expected' ? RuntimeExpected<Data[Key]> : Data[Key];
};
