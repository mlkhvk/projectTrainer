import React, {useState, useEffect} from 'react';
import CommentModal from './ModalPage.tsx'
import '../styles/MainPage.css';

//структура задания
interface Task {
    theme: string; //название задания (может быть общее или разные для каждого этапа)
    table: string[][]; //таблица с характеристиками 
    text: string[]; //текст
    options: string[]; //варианты ответов
    answers: string[]; //правильные ответы
    comments: string[]; //комментарии к заданию
}

//пропсы
interface ThemePageProps{
    theme: string; //id выбранной темы
    onFinish: (score: number, results: {step: number;theme: string;isCorrect: boolean}[]) => void;
    onReturn: () => void;
}

const ThemePage = ({theme, onFinish, onReturn}) => {
  const [tasks, setTasks] = useState<Task[]>([]); //все задания текущей темы
  const [currentStep, setCurrentStep] = useState(0); //текущий этап (индекс в массиве tasks)
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]); //выбранные пользователем ответы для каждого селекта
  const [attemptedSteps, setAttemptedSteps] = useState<Set<number>>(new Set()); //пройденные этапы
  const [checked, setChecked] = useState(false); //проверка текущего этапа
  const [showModal, setShowModal] = useState(false); //отображение модального окна
  const [score, setScore] = useState(0); //текущий счет пользователя
  const [modalLocked, setModalLocked] = useState(true); //блокировка модального окна во время отсчета
  const [results, setResults] = useState<{step: number; theme: string; isCorrect: boolean}[]>([]); //детальные результаты по каждому этапу
  //загрузка заданий
  useEffect(() => {
    const loadTask = async() => {
        try {
            if(theme === 'full'){
              //для полного теста все темы
                const modules = await Promise.all([
                    import(`../data/ram.json`),
                    import(`../data/cpu.json`),
                    import(`../data/ssd.json`),
                    import(`../data/hdd.json`),
                    import(`../data/motherboard.json`)
                ]);
                //все задания в одном массиве
                const allTasks = modules.flatMap(mod => mod.default);
                setTasks(allTasks);
            } else {
              //загрузка конкретной темы
                const data = await import(`../data/${theme}.json`);
                setTasks(data.default);
            }
        }catch (error) {
            console.error('Ошибка при загрузке заданий:', error);
        }
    };
    loadTask();
  }, [theme]);

  //таймер блокировки модального окна
  useEffect(() => {
    if(showModal){
      //таймер разблокировки 
        const timer = setTimeout(() => {
            setModalLocked(false);
        }, 5000);                           // <========= Тут менять, чтобы изменить время блокировки (сейчас 5 секунд)
        return () => clearTimeout(timer);
    }else {
      //сброс блокировки при скрытии модального окна
        setModalLocked(true);
    }
  }, [showModal]);
  if (tasks.length === 0) {return <div>Загрузка страницы..</div>;} //загрузка страницы
  //завершение всех заданий
  if (currentStep >= tasks.length) {
    onFinish(score, results); return null; }
  const task = tasks[currentStep];

  //выбор варианта в селекте  
  const handleOptionClick = (index: number, option: string) => {
    const newSelections = [...selectedOptions];
    newSelections[index] = option;
    setSelectedOptions(newSelections);
  };

  //проверка ответов пользователем
  const handleCheck = () => {
    if (!checked) {
      //подсчет правильных ответов
      const correctCount = task.answers.reduce((count, answer, idx) => {
      return count + (selectedOptions[idx] === answer ? 1 : 0);
    }, 0);  
    const isCorrect = correctCount === task.answers.length;
    const partialCorrect = correctCount > 0 && correctCount < task.answers.length;
    // сохраняем результат, если этап не был пройден повторно
    if (!attemptedSteps.has(currentStep)) {
      setResults(prev => [
        ...prev,
        {
          step: currentStep,
          theme: task.theme,
          isCorrect,
          partialCorrect
        }
      ]);
      //начисление баллов
      if (isCorrect) {
        setScore(prev => prev + 1);
      } else if (partialCorrect) {
        setScore(prev => prev + 0.5);
      }
      //отмечаем этап как пройденный
      setAttemptedSteps(prev => new Set(prev).add(currentStep));
    }
  }
  setChecked(true);
  };

  //закрытие модального окна
  const handleModalClose = () => {
    if (!modalLocked) {
      setShowModal(false);
    }
  };

  //переход к следующему этапу
  const handleModalNext = () => {
    if (!modalLocked) {
      setShowModal(false);
      if (currentStep < tasks.length - 1) {
        //следующий этап
        setCurrentStep(prev => prev + 1);
        setSelectedOptions([]);
        setChecked(false);
      } else {
        //завершаем все этапы
        onFinish(score, results);
      }
    }
  };

  //модальное окнр для завершения или перехода дальше
  const nextStep = () => {
    if (currentStep === tasks.length - 1) {
      setShowModal(true);
    } else {
      setShowModal(true);
    }
  };

  //возврат к предыдущеиу заданию
  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
    setSelectedOptions([]);
    setChecked(false);
  };
  
  //повторная попытка текущего задания
  const handleFix = () => {
  if (!modalLocked) {
    setShowModal(false);
    setSelectedOptions([]);
    setChecked(false);
  }
  };

  //текст с селкторами
  const renderTextWithGaps = () => {
    const result: React.ReactNode[] = [];
    const gapCount = task.text.length - 1;
    for (let idx = 0; idx < task.text.length; idx++) {
      //текстовая часть
      result.push(
        <span key={`text-${idx}`} className="text-part">
          {task.text[idx]}
        </span>
      );
      //выпадающий список для пропуска
      if (idx < gapCount) {
        result.push(
          <select key={`select-${idx}`} value={selectedOptions[idx] || ''} onChange={(e) => handleOptionClick(idx, e.target.value)} disabled={checked}> {/* Блокировка после проверки*/}
            <option value="" hidden></option> 
            {task.options.map((opt, i) => (
              <option key={i} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );
        //отображение правильного ответа или нет 
        if (checked) {
          result.push(
            <span key={`check-${idx}`} className="checkmark">
              {selectedOptions[idx] === task.answers[idx] ? '✔️' : '❌'}
            </span>
          );
        }
      }
    }
    return result;
  };
  return (
    <div className="main-container">
      {/* Модальное окно с комментариями */}
      {showModal && (
        <CommentModal
          comments={task.comments || ['Комментарии отсутствуют']}
          onClose={handleModalClose}
          onFix={handleFix}
          onNext={handleModalNext}
          locked={modalLocked}
        />
      )}
      {/* Возврат в лобби */}
      <button className="return-button1" onClick={onReturn}>←</button>
      {/* Таблица с характеристиками */}
      <div className="task-table">
        <table>
          <tbody>
            {task.table.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Текст с пропусками */}
      <div className="text-area">
        <h3 className="text-title">{task.theme}</h3>
        <p className="text-content">{renderTextWithGaps()}</p>
      </div>
      {/* список вариантов отвеов */}
      <div className="options-section">
        <h4>Варианты:</h4>
        <ul>
          {task.options.map((opt, idx) => (
            <li key={idx}>{opt}</li>
          ))}
        </ul>
      </div>
      {/* Управляющие кнопки */}
      <div className="controls">
        <button onClick={prevStep} disabled={currentStep === 0} className="nav-button">Предыдущий этап</button>
        <button onClick={handleCheck} disabled={selectedOptions.some(opt => !opt)}>Проверить</button>
        <button onClick={nextStep} disabled={!checked} className="nav-button">Продолжить</button>
      </div>
      {/* Идентифыикатор прогресса */}
      <div className="progress"> Этап {currentStep + 1} / {tasks.length}
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((currentStep + 1) / tasks.length) * 100}%` }}/>
        </div>
      </div>
    </div>
  );
};
export default ThemePage;