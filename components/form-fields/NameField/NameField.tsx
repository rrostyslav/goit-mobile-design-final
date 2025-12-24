import { BaseInput } from "@/components/common/BaseInput"
import { Typography } from "@/components/common/Typography"
import { Controller, useFormContext } from "react-hook-form"
import { View } from "react-native"

type NameFieldProps = {
  name: string
  placeholder?: string
}

export const NameField = ({ name, placeholder = "Username" }: NameFieldProps) => {
  const { control } = useFormContext()

  return (
    <Controller
      control={control}
      render={({ field: { onChange, onBlur, value }, fieldState }) => (
        <View>
          <BaseInput
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder={placeholder}
            autoCapitalize="none"
          />
          {fieldState.error?.message !== undefined && (
            <Typography name="body-m" color="textPrimary">
              {fieldState.error.message}
            </Typography>
          )}
        </View>
      )}
      name={name}
    />
  )
}
