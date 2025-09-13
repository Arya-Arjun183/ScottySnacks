
import userEvent from '@testing-library/user-event';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});

test('shows MapUI when button is clicked', async () => {
  render(<App />);
  const button = screen.getByTestId('open-map-btn');
  expect(button).toBeInTheDocument();
  await userEvent.click(button);
  // After clicking, the map image should be in the document
  const mapImg = screen.getByAltText(/full screen/i);
  expect(mapImg).toBeInTheDocument();
});
