import React, { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { TextInput } from "react-native-paper";
import { toYmd } from "@/utils/dateHelpers";

interface Props {
  label: string;
  valueYmd: string;
  onChange: (ymd: string) => void;
  minimumDate?: Date;
}

export function DateField({ label, valueYmd, onChange, minimumDate }: Props) {
  const [open, setOpen] = useState(false);
  const date = valueYmd ? new Date(`${valueYmd}T00:00:00`) : new Date();

  return (
    <>
      <TextInput
        label={label}
        mode="outlined"
        value={valueYmd}
        editable={false}
        onPressIn={() => setOpen(true)}
        right={<TextInput.Icon icon="calendar" onPress={() => setOpen(true)} />}
      />
      {open ? (
        <DateTimePicker
          value={date}
          mode="date"
          minimumDate={minimumDate}
          onChange={(event, selected) => {
            setOpen(false);
            if (event.type === "set" && selected) {
              onChange(toYmd(selected));
            }
          }}
        />
      ) : null}
    </>
  );
}
