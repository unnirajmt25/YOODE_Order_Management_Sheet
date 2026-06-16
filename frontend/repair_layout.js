const fs = require('fs');

const missingJsx = `
        </div>

        {/* Middle Column: Design Proofs */}
        <div className="col-span-1 flex flex-col gap-4">
          <Card className={cardStatusClass}>
            <CardHeader title="Design Proofs" icon={ImagePlus} />
            <CardBody className="flex flex-col h-full min-h-[300px]">
              
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-bg-main border border-border rounded-lg mb-4">
                <p className="text-sm text-muted mb-4">No proofs uploaded yet.</p>
                <p className="text-xs text-muted mb-6">This order has been accepted by another designer.</p>
                
                <div className="self-end mt-auto mb-6">
                  <span className="bg-primary text-white text-xs px-4 py-1.5 rounded-full font-medium shadow-sm">
                    Uploaded Art
                  </span>
                </div>

                <div className="flex items-center gap-3 w-full justify-center mt-4">
                  <button className="border border-border bg-white text-xs font-semibold px-6 py-2 rounded-full shadow-sm hover:shadow transition-shadow">jpg/png</button>
                  <button className="border border-border bg-white text-xs font-semibold px-6 py-2 rounded-full shadow-sm hover:shadow transition-shadow">pdf</button>
                  <button className="border border-border bg-white text-xs font-semibold px-6 py-2 rounded-full shadow-sm hover:shadow transition-shadow">corel/ai</button>
                </div>
              </div>

            </CardBody>
          </Card>
        </div>

        {/* Right Column: Communication & Comments */}
        <div className="col-span-1 flex flex-col gap-4 h-full">
          <Card className={\`\${cardStatusClass} flex-1 flex flex-col\`}>
            <CardHeader title="Communication & Comments" icon={MessageSquare} />
            <CardBody className="flex flex-col flex-1 relative">
              <div className="flex flex-col gap-4 mb-16 pr-2" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {[...order.comments].reverse().map(c => (
                  <div key={c.id} className="bg-white border border-border shadow-sm rounded-lg p-4 flex items-start gap-4 w-full relative">
                    <div 
                      className="flex items-center justify-center text-white font-semibold text-sm rounded-full"
                      style={{ 
                        backgroundColor: '#8B5CF6', // Purple avatar from screenshot
                        width: '40px', 
                        height: '40px',
                        flex: '0 0 40px',
                        borderRadius: '50%'
                      }}
                    >
                      {c.author.substring(0, 2).toUpperCase()}
                    </div>
                    
                    <div className="flex flex-col flex-1 w-full">
                      <div className="flex justify-between items-start mb-1 w-full">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-text-main">{c.author}</span>
                            {c.author !== 'System' && (
                              <span className="text-primary text-xs font-semibold">
                                Internal
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-muted">{new Date(c.timestamp).toLocaleString()}</span>
                        </div>
                        
                        <div className="border border-border rounded flex flex-col gap-0.5 px-1 py-1 text-muted cursor-pointer hover:bg-gray-50">
                          <div className="w-1 h-1 bg-muted rounded-full"></div>
                          <div className="w-1 h-1 bg-muted rounded-full"></div>
                          <div className="w-1 h-1 bg-muted rounded-full"></div>
                        </div>
                      </div>
                      <p className="text-sm mt-1">{c.text}</p>
                    </div>
                  </div>
                ))}
                
                {order.comments.length === 0 && (
                  <p className="text-sm text-muted">No comments yet.</p>
                )}
              </div>

              <div className="absolute bottom-0 left-0 w-full bg-white pt-2 border-t border-border mt-auto">
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <Input 
                    placeholder="Type a comment..." 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 rounded-full bg-bg-main border-transparent"
                  />
                  <Button type="submit" className="bg-primary text-white rounded-full w-10 h-10 p-0 flex items-center justify-center">
                    <Send size={16} />
                  </Button>
                </form>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
      
      {/* Bottom Right Send to QA button */}
      {currentUser.role?.toUpperCase() === 'DESIGNER' && order.status === 'Assigned to Designer' && (
        <div className="flex justify-end mt-6">
          <Button 
            className="bg-success text-white hover:bg-success-bg font-semibold px-8 py-3 rounded-full shadow-sm"
            onClick={() => {
              updateOrderStatus(id, 'QA Review');
              addComment(id, \`Order sent to QA by \${currentUser.name}.\`);
            }}
          >
            Send to QA
          </Button>
        </div>
      )}

      {/* Reject Reason Modal */}
      {showRejectInput && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-danger">
              <XCircle /> Reject & Request Revision
            </h3>
            <p className="text-sm text-muted mb-4">Please provide detailed feedback for the designer.</p>
            <textarea 
              className="w-full border border-border rounded-md p-3 text-sm min-h-[120px] focus:outline-none focus:border-primary mb-4"
              placeholder="What needs to be fixed?"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            ></textarea>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setShowRejectInput(false)}>Cancel</Button>
              <Button className="bg-danger text-white hover:bg-danger-bg" onClick={handleReject}>
                Submit Revision Request
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
`;

let content = fs.readFileSync('src/pages/OrderDetails.jsx', 'utf8');

// The file was truncated after </Card>. 
// I will append my missingJsx to the end of the file.
// First, check if the file ends properly.
if (!content.includes('export default OrderDetails;')) {
  fs.writeFileSync('src/pages/OrderDetails.jsx', content.trim() + missingJsx);
  console.log("Successfully repaired and rebuilt OrderDetails.jsx!");
} else {
  console.log("File already looks complete. Check if the layout is correct.");
}
