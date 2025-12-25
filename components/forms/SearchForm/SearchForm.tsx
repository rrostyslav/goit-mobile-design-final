import { FormProvider, useForm, useWatch } from "react-hook-form"
import { SearchField } from "@/components/form-fields/SearchField"
import { useEffect } from "react"

type SearchFormProps = {
  onSearch: (value: string) => void
}

type SearchFormState = {
  searchLine: string
}

export const SearchForm = ({ onSearch }: SearchFormProps) => {
  const form = useForm<SearchFormState>({
    defaultValues: {
      searchLine: "",
    },
  })
  const searchLine = useWatch({ control: form.control, name: "searchLine" })

  useEffect(() => {
    const timeout = setTimeout(() => {
      onSearch(searchLine ?? "")
    }, 300)

    return () => {
      clearTimeout(timeout)
    }
  }, [onSearch, searchLine])

  return (
    <FormProvider {...form}>
      <SearchField name="searchLine" />
    </FormProvider>
  )
}
