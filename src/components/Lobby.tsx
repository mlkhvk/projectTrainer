import React from 'react';
import '../styles/Lobby.css';

//массив тем с идентификаторами
const themes = [
  {id: 'ram', name: 'ОЗУ'},
  {id: 'cpu', name: 'Процессор'},
  {id: 'ssd', name: 'SSD'},
  {id: 'hdd', name: 'HDD'},
  {id: 'motherboard', name: 'Материнская плата'},
  {id: 'full', name: 'Полный тест'} //все темы вместе
];

//пропсы компонента Lobby
interface LobbyProps {
  onThemeSelect: (theme: string) => void; //обратный вызов при выборе темы
};

//компонент лобби
const Lobby: React.FC<LobbyProps> = ({onThemeSelect}) => {
  return(
    <div className='lobby-container'>
      <h1 className='first-text'>Онлайн тренажёр</h1>
      <div className='description'>
        <div className='description-text'> 
        <p>Добро пожаловать в онлайн-тренажёр по аналитике компьютерного оборудования!</p>
        <p>В каждом задании ты увидишь текст с пропусками. Твоя задача - правильно заполнить пробелы, выбирая подходящие предложения или слова из предложенных вариантов.</p>
        <p>За правильные ответы ты будешь получать баллы, а в конце узнаешь, насколько хорошо разбираешься в выбранной теме.</p>
        <p>Выбери одну из тем ниже и начни прямо сейчас!</p>
        </div>
      </div>
      <h2 className='second-text'>Выберите тему</h2>
      {/* контейнер с кнопками выбора тем */}
      <div className='themes'>
        {themes.map((theme) => (
          <button key={theme.id} //уникальный ключ  
          className='theme-button' onClick={() => onThemeSelect(theme.id)}> {/* передаем ID темы при клике */}
            {theme.name}</button> //отображаем название 
        ))};
      </div>
    </div>
  )
}
export default Lobby;