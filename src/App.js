import React, { useState } from 'react';
import Lobby from './components/Lobby.tsx';
import ThemePage from './components/ThemePage.tsx';
import ResultsPage from './components/ResultsPage.tsx';
import './styles/App.css';

//Главный компонент приложения, отвечающий за навигацию между страницами
function App() {
  const [currentPage, setCurrentPage] = useState('lobby'); //текущая страница: 'lobby', далее может быть 'theme' или 'results'
  const [selectedTheme, setSelectedTheme] = useState(''); //выбранная тема
  const [score, setScore] = useState(0); //общий счет пользователя 
  const [results, setResults] = useState([]); //массив резуьтатов по каждому этапу 
  
  //Выбор темы в лобби
  const handleThemeSelect = (theme) => {
    setSelectedTheme(theme); //сохраняем выбранную тему
    setCurrentPage('theme'); //переходим на страницу с заданиями
    setScore(0);  //сбрасываем счет пользователя
    setResults([]); //очищаем предыдущие результаты
  };

  //Завершение всех заданий в одной теме  
  const handleFinish = (finalScore, finalResults) => {
    setScore(finalScore); //сохраняем финаоьный счет
    setResults(finalResults); //сохраняем детальные результаты
    setCurrentPage('results'); //переход на страницу с результатмии
  };

  //возврат в лобби
  const returnToLobby = () => {
    setCurrentPage('lobby');
  };
  return(
    <div className='wrapper'>
      <div className='container'>
        {currentPage === 'lobby' && <Lobby onThemeSelect={handleThemeSelect} />} 
        {currentPage === 'theme' && (
          <ThemePage theme={selectedTheme} onFinish={handleFinish} onReturn={returnToLobby} />
        )}
        {currentPage === 'results' && (
          <ResultsPage score={score} theme={selectedTheme} results={results} onReturn={returnToLobby} />
        )}
      </div>
      <footer class="footer">
        <div class="footer-content">
          <p>ЯрГУ, Архитектура вычислительных систем, разработано <a href="https://t.me/mlkhvkk" target="_blank" class="footer-link">@mlkhvkk</a>. <span/>
          По всем вопросам обращаться по адресу: <a href="mailto:sazhin_sv1@mail.ru" class="footer-link">sazhin_sv1@mail.ru</a></p>
        </div>
      </footer>
    </div>
  );
}
export default App;