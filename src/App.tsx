import { BrainViewer } from './scene/BrainViewer.tsx';

/** Page layout (plan §5.3). For now a header and the 3D view; the side panels come in later tasks. */
export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Cerebrum homo</h1>
      </header>
      <main className="app-main">
        <BrainViewer />
      </main>
    </div>
  );
}
