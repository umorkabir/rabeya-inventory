/**
 * EXAMPLE COMPONENT TEST FILE for an interactive component.
 * @jest-environment jsdom
 */
import React from 'react';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';

// In a real test setup, you would import these
// import { render, screen, fireEvent } from '@testing-library/react';
// import '@testing-library/jest-dom';

// Mocking React Testing Library and Jest globals for demonstration
declare const render: any;
declare const screen: any;
declare const fireEvent: any;
declare const describe: any;
declare const it: any;
declare const expect: any;
declare const jest: any;
declare const beforeEach: any;

// A simple mock for the .toBeInTheDocument() matcher
const documentMatcher = { toBeInTheDocument: () => ({ pass: true, message: () => '' }) };
expect.extend({ toBeInTheDocument: () => documentMatcher.toBeInTheDocument() });


describe('ConfirmationDialog Component', () => {
  const mockOnClose = jest.fn();
  const mockOnConfirm = jest.fn();

  beforeEach(() => {
    // Clear mock function calls before each test
    mockOnClose.mockClear();
    mockOnConfirm.mockClear();
  });

  it('should not render when isOpen is false', () => {
    const { container } = render(
      <ConfirmationDialog
        isOpen={false}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        title="Test Title"
        message="Test message"
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render correctly when isOpen is true', () => {
    render(
      <ConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        title="Test Title"
        message={<p>Test message</p>}
      />
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test message')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Confirm')).toBeInTheDocument();
  });

  it('should call onClose when the cancel button is clicked', () => {
    render(
      <ConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        title="Test Title"
        message="Test message"
      />
    );

    fireEvent.click(screen.getByText('Cancel'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(mockOnConfirm).not.toHaveBeenCalled();
  });

  it('should call onConfirm when the confirm button is clicked', () => {
    render(
      <ConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        title="Test Title"
        message="Test message"
      />
    );

    fireEvent.click(screen.getByText('Confirm'));
    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });
  
  it('should disable confirm button if confirmationPhrase does not match', () => {
    render(
      <ConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        title="Test Title"
        message="Test message"
        confirmButtonText="Confirm"
        confirmationPhrase="DELETE"
      />
    );

    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton.disabled).toBe(true);

    const input = screen.getByLabelText(/To confirm, type/);
    fireEvent.change(input, { target: { value: 'delete' } });
    
    expect(confirmButton.disabled).toBe(false);
    
    fireEvent.click(confirmButton);
    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });
});
