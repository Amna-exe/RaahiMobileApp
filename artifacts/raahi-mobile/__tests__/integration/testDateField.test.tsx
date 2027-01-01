import { fireEvent, render, screen } from '@testing-library/react-native';
import { TestDateField } from '@/src/components/ui/TestDateField';

const inDays = (days: number) => new Date(Date.now() + days * 86400000);

describe('test date field', () => {
  it('opens from the button, and again after it was closed', async () => {
    await render(<TestDateField value={null} onChange={jest.fn()} />);
    expect(screen.queryByTestId('test-date-picker')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Choose test date'));
    await fireEvent(screen.getByTestId('test-date-picker'), 'onDismiss');
    expect(screen.queryByTestId('test-date-picker')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Choose test date'));
    expect(screen.getByTestId('test-date-picker')).toBeTruthy();
  });

  it('accepts a future date and refuses a past one', async () => {
    const onChange = jest.fn();
    await render(<TestDateField value={null} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Choose test date'));
    await fireEvent(screen.getByTestId('test-date-picker'), 'onValueChange', {}, inDays(-1));
    expect(screen.getByText('Choose today or a later date.')).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();

    const future = inDays(30);
    await fireEvent(screen.getByTestId('test-date-picker'), 'onValueChange', {}, future);
    expect(onChange).toHaveBeenCalledWith(future.toISOString());
  });

  it('clears the date', async () => {
    const onChange = jest.fn();
    await render(<TestDateField value={inDays(3).toISOString()} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Clear test date'));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
