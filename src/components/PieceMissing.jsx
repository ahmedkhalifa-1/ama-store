import { CloseIcon } from './Icons.jsx'

/* A piece URL that leads nowhere: a sold piece whose link was kept, or a
   typo. It says so plainly instead of opening an empty page. */
export default function PieceMissing({ onClose }) {
  return (
    <div className="pv is-open" role="dialog" aria-modal="true" aria-label="Piece not found">
      <div className="pv__bar">
        <button className="pv__close" type="button" onClick={onClose}>
          <CloseIcon />
          <span>Close</span>
        </button>
      </div>
      <div className="miss">
        <p className="miss__k">Not here</p>
        <h2 className="miss__title">This piece is not on the rack.</h2>
        <p className="miss__text">
          It may have sold, or the link may be wrong. Everything still here is on the rack.
        </p>
        <button className="btn btn--solid miss__go" type="button" onClick={onClose}>
          See what is on the rack
        </button>
      </div>
    </div>
  )
}
