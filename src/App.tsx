/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ChatContainer from './components/ChatContainer';

export default function App() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-0 sm:p-4 font-sans">
      <div className="w-full max-w-2xl h-screen sm:h-[90vh] sm:rounded-lg overflow-hidden relative">
        <ChatContainer />
      </div>
    </main>
  );
}
