import { FaGithub, FaLinkedinIn } from 'react-icons/fa6'
import { MdOutlineMailOutline, MdOutlineDownload } from 'react-icons/md'
import HoverLinks from '../HoverLinks/HoverLinks'
import './SocialIcons.css'

const SocialIcons = () => {
  return (
    <div className="social-fixed">
      <div className="social-icons-wrap" id="social" data-cursor="icons">
        <span>
          <a
            href="https://github.com/rishabhworks"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            data-cursor="disable"
            title="GitHub"
          >
            <FaGithub />
          </a>
        </span>
        <span>
          <a
            href="https://www.linkedin.com/in/rishabh--mishra"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            data-cursor="disable"
            title="LinkedIn"
          >
            <FaLinkedinIn />
          </a>
        </span>
        <span>
          <a
            href="mailto:mishrris@sheridancollege.ca"
            aria-label="Email"
            data-cursor="disable"
            title="Send Email"
          >
            <MdOutlineMailOutline />
          </a>
        </span>
      </div>

      {/* Resume PDF — add your PDF to /public/resume.pdf */}
      <a
        href="/resume.pdf"
        download="Rishabh_Mishra_Resume.pdf"
        className="resume-btn"
        data-cursor="disable"
        title="Download Resume"
      >
        <HoverLinks text="RESUME" />
        <MdOutlineDownload className="resume-icon" />
      </a>

      <div className="social-line" />
    </div>
  )
}

export default SocialIcons
