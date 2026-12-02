import { useState } from 'react';

const useForm = (callback, defaultValues = {}) => {
  const [values, setValues] = useState(defaultValues);

  const handleSubmit = (event) => {
    event.preventDefault();
    callback({ ...values });
  };

  const handleChange = (input) => {
    const isSliderValue = typeof input === 'number';
    const name = isSliderValue ? 'difficulty' : input.target.name;
    const rawValue = isSliderValue ? input : input.target.value;
    const value = name === 'difficulty' ? Number(rawValue) : rawValue;

    setValues(currentValues => ({
      ...currentValues,
      [name]: value,
    }));
  };

  return {
    handleChange,
    handleSubmit,
    values,
  };
};

export default useForm;