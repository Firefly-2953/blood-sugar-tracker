import { AppLayout } from './components/layout/AppLayout';

function App() {
  return (
    <AppLayout>
      <section className="intro-section" aria-labelledby="page-title">
        <p className="eyebrow">Milestone 1</p>
        <h1 id="page-title">Blood Sugar Tracker</h1>
        <p>
          A React and TypeScript app foundation for tracking glucose readings,
          trends, and health context over time.
        </p>
      </section>
    </AppLayout>
  );
}

export default App;
