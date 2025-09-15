import React from 'react';
import '../styles/ResultsPage.css';

//пропсы страницы результатов
interface ResultsPageProps{
    score: number;  //исходный счет
    theme: string; //id темы
    results: { //детальные результаты по каждому этапу
        step: number; //этап
        theme: string; //название задания
        isCorrect: boolean; //полностью правильно
        partialCorrect?: boolean; //частично правильно (хотя бы 1 ошибка)
    }[];
    onReturn: () => void; //возврат в лобби
}

//словарь для преобразования id тем 
const themeNames: Record<string, string> = {
    ram: "ОЗУ",
    cpu: "Процессор",
    ssd: "SSD",
    hdd: "HDD",
    motherboard: "Материнская плата",
    full: "Полный тест"
}

//компонент страницы результатов
const ResultsPage: React.FC<ResultsPageProps> = (
    {
        score, theme, results, onReturn
    }
) => {
    //пересчет с учетом частично правильных ответов 
    const adjustedScore = results.reduce((acc, result) => {
        if (result.isCorrect) return acc + 1; //полный балл
        if (result.partialCorrect) return acc + 0.5; // полбалла за частичный ответ 
        return acc; //нет баллов
    }, 0);
    return (
        <div className="results-container">
            <h1>Результаты</h1>
            {/* Отображение названия темы */}
            <p className="theme2">Тема: {themeNames[theme] || theme}</p>
            {/* Отображение финального счета */}
            <div className="score-display">Ваш результат: <span>{adjustedScore.toFixed(1)}</span> баллов из {results.length}</div>
            <div className="steps-results">
                {/* Отображение детального результата по этапам */}
                <h3>Результаты по этапам: </h3>
                <ul>
                    {results.map((result, index) => (
                        <li key={index} className={result.isCorrect ? 'correct' : result.partialCorrect ? 'partial' : 'incorrect'}> Этап {result.step + 1}: {result.theme}
                        <span className="result=icon">
                            {result.isCorrect ? '✓' : result.partialCorrect ? '~' : '✗'}
                        </span>
                        </li>
                    ))}
                </ul>
            </div>
            {/* Возврат в лобби */}
            <button className="return-button" onClick={onReturn}>Вернуться на главное меню</button>
        </div>
    );
};
export default ResultsPage;