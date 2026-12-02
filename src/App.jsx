import { Container } from '@mantine/core';
import Header from './Components/Header/Header';
import Todo from './Components/Todo';
import Footer from './Components/Footer/Footer';

export default function App() {
  return (
    <>
      <Header />
      <Container component="main" size="md" py="lg">
        <Todo />
      </Container>
      <Footer />
    </>
  );
}