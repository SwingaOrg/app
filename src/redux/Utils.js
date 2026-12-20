/*
  Returns an object with its props filtered by a given array or object.
*/
export const reduceProps = (obj, props) => {
  if (
    typeof obj !== 'object' ||
    (!Array.isArray(props) && typeof props !== 'object')
  )
    return null
  let newObj = {}

  // Transform props to array if not already before iterating
  ;(Array.isArray(props) ? props : Object.keys(props)).forEach(key => {
    if (obj.hasOwnProperty(key)) {
      newObj[key] = obj[key]
    }
  })
  return newObj
}
