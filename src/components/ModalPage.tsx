import React, { useState, useEffect } from 'react';
import '../styles/ModalPage.css';

//пропсы модального окна
interface CommentModalProps {
  comments: string[]; //массив комментариев 
  onClose: () => void; //обратный вызов закрытия модального окна
  onFix: () => void; //обратный вызов кнопки "Исправить"
  onNext: () => void; //обратный вызов кнопки "продолжить"
  locked: boolean; //блокировка кнопок во время отсчета
}

const CommentModal: React.FC<CommentModalProps> = ({ 
  comments, 
  onClose,
  onFix, 
  onNext,
  locked 
}) => {
  const [countDown, setCountDown] = useState(5); //таймер обратного отсчета (5 секунд)
  useEffect(() => { //эффект для запуска таймера, когда кнопка заблокирована
    if (locked) {
      const timer = setInterval(() => { //обновление таймера каждую секунду
        setCountDown(prev => Math.max(prev - 1, 0)); //счетчик уменьшается на 1 секунду, но не ниже 0
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [locked]);
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Комментарий к заданию</h3>
        {/* Блок с комментариямии */}
        <div className="comments">
          {comments.map((comment, idx) => (
            <p key={idx}>{comment}</p>
          ))}
        </div>
        {/* Отображение обратного отсчета */}
        {locked && (
          <div className="countdown">Окно можно будет закрыть через: {countDown} сек.</div>
        )}
        {/* Кнопки действий */}
        <div className="modal-buttons">
          <button onClick={onFix} disabled={locked} className={locked ? 'disabled-button' : ''}>Исправить</button>
          <button onClick={onNext} disabled={locked} className={locked ? 'disabled-button' : ''}>
            {locked ? 'Доступно через ' + countDown + ' сек.' : 'Продолжить'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommentModal;