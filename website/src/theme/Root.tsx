import type {ReactNode} from 'react';
import {PomodoroProvider} from '@site/src/components/Pomodoro/PomodoroContext';
import {PomodoroWidget} from '@site/src/components/Pomodoro/PomodoroWidget';

export default function Root({children}: {children: ReactNode}) {
  return (
    <PomodoroProvider>
      {children}
      <PomodoroWidget />
    </PomodoroProvider>
  );
}
